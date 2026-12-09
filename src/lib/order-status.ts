export const ORDER_STATUS_VALUES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUS_VALUES)[number];

export type ActorRole = "USER" | "ADMIN";

type TransitionRule = {
  to: OrderStatus;
  allowedRoles: ActorRole[];
};

export const ALLOWED_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    { to: "CONFIRMED", allowedRoles: ["ADMIN"] },
    { to: "REJECTED", allowedRoles: ["ADMIN"] },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"] },
  ],
  CONFIRMED: [
    { to: "SHIPPED", allowedRoles: ["ADMIN"] },
    { to: "REJECTED", allowedRoles: ["ADMIN"] },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"] },
  ],
  SHIPPED: [{ to: "DELIVERED", allowedRoles: ["ADMIN"] }],
  DELIVERED: [{ to: "RETURN_REQUESTED", allowedRoles: ["USER"] }],
  RETURN_REQUESTED: [
    { to: "RETURNED", allowedRoles: ["ADMIN"] },
    { to: "RETURN_REJECTED", allowedRoles: ["ADMIN"] },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

const RETURN_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export function isReturnWindowOpen(deliveredAt?: Date | string | null): boolean {
  if (!deliveredAt) return false;
  const deliveredTime = new Date(deliveredAt).getTime();
  if (Number.isNaN(deliveredTime)) return false;
  return Date.now() - deliveredTime <= RETURN_WINDOW_MS;
}

export function getAllowedNextStatuses(
  currentStatus: OrderStatus,
  role: ActorRole,
  deliveredAt?: Date | string | null
): OrderStatus[] {
  const rules = ALLOWED_TRANSITIONS[currentStatus] ?? [];
  return rules
    .filter((rule) => {
      if (!rule.allowedRoles.includes(role)) return false;
      if (
        currentStatus === "DELIVERED" &&
        rule.to === "RETURN_REQUESTED" &&
        !isReturnWindowOpen(deliveredAt)
      ) {
        return false;
      }
      return true;
    })
    .map((rule) => rule.to);
}

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: ActorRole,
  deliveredAt?: Date | string | null
): boolean {
  return getAllowedNextStatuses(from, role, deliveredAt).includes(to);
}

export function requiresReason(status: OrderStatus): boolean {
  return (
    status === "CANCELLED" ||
    status === "REJECTED" ||
    status === "RETURN_REQUESTED" ||
    status === "RETURN_REJECTED"
  );
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return Rejected",
};

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-sky-100 text-sky-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-slate-200 text-slate-700",
  REJECTED: "bg-red-100 text-red-800",
  RETURN_REQUESTED: "bg-orange-100 text-orange-800",
  RETURNED: "bg-purple-100 text-purple-800",
  RETURN_REJECTED: "bg-rose-100 text-rose-800",
};
