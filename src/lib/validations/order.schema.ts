import { z } from "zod";
import { ORDER_STATUS_VALUES } from "@/lib/order-status";

export const orderTransitionSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
  nextStatus: z.enum(ORDER_STATUS_VALUES),
  reason: z.string().trim().max(500, "Reason is too long.").optional(),
});

export type OrderTransitionInput = z.infer<typeof orderTransitionSchema>;
