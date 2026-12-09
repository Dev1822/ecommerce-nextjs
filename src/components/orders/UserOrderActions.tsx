"use client";

import { useActionState, useState } from "react";
import {
  type TransitionActionState,
  userOrderTransitionAction,
} from "@/actions/order.actions";
import {
  getAllowedNextStatuses,
  type OrderStatus,
} from "@/lib/order-status";

const initialState: TransitionActionState = {};

export default function UserOrderActions({
  orderId,
  currentStatus,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string | null;
}) {
  const allowed = getAllowedNextStatuses(currentStatus, "USER", deliveredAt);
  const [selectedAction, setSelectedAction] = useState<OrderStatus | null>(
    null
  );
  const [state, formAction, pending] = useActionState(
    userOrderTransitionAction,
    initialState
  );

  if (allowed.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="text-sm font-semibold text-slate-900">Order Actions</h3>

      {state.message && (
        <p
          role="alert"
          className={`rounded-md px-3 py-2 text-xs font-medium ${
            state.success
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </p>
      )}

      {!selectedAction ? (
        <div className="flex flex-wrap gap-3">
          {allowed.includes("CANCELLED") && (
            <button
              type="button"
              onClick={() => setSelectedAction("CANCELLED")}
              className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              Cancel Order
            </button>
          )}
          {allowed.includes("RETURN_REQUESTED") && (
            <button
              type="button"
              onClick={() => setSelectedAction("RETURN_REQUESTED")}
              className="rounded-lg border border-orange-300 bg-white px-4 py-2 text-sm font-medium text-orange-700 hover:bg-orange-50"
            >
              Request Return
            </button>
          )}
        </div>
      ) : (
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="orderId" value={orderId} />
          <input type="hidden" name="nextStatus" value={selectedAction} />

          <div>
            <label
              htmlFor="user-order-reason"
              className="block text-xs font-medium text-slate-700"
            >
              {selectedAction === "CANCELLED"
                ? "Reason for cancellation"
                : "Reason for return request"}{" "}
              <span className="text-red-600">*</span>
            </label>
            <textarea
              id="user-order-reason"
              name="reason"
              rows={2}
              required
              placeholder="Please enter a short reason..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {pending
                ? "Submitting..."
                : selectedAction === "CANCELLED"
                  ? "Confirm Cancellation"
                  : "Submit Return Request"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setSelectedAction(null)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Back
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
