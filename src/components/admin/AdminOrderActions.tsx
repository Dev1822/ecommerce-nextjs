"use client";

import { useActionState, useState } from "react";
import {
  adminOrderTransitionAction,
  type TransitionActionState,
} from "@/actions/order.actions";
import {
  getAllowedNextStatuses,
  type OrderStatus,
  requiresReason,
  STATUS_LABELS,
} from "@/lib/order-status";

const initialState: TransitionActionState = {};

export default function AdminOrderActions({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const allowed = getAllowedNextStatuses(currentStatus, "ADMIN");
  const [pendingReasonFor, setPendingReasonFor] = useState<OrderStatus | null>(
    null
  );
  const [state, formAction, pending] = useActionState(
    adminOrderTransitionAction,
    initialState
  );

  if (allowed.length === 0) {
    return (
      <div className="rounded-xl bg-white p-5 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
        This order is in a terminal state (
        <strong>{STATUS_LABELS[currentStatus]}</strong>) and cannot be changed
        further.
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-base font-semibold text-slate-900">
        Allowed Status Transitions
      </h2>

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

      {!pendingReasonFor ? (
        <div className="flex flex-wrap gap-3">
          {allowed.map((nextStatus) => {
            if (requiresReason(nextStatus)) {
              return (
                <button
                  key={nextStatus}
                  type="button"
                  disabled={pending}
                  onClick={() => setPendingReasonFor(nextStatus)}
                  className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  {STATUS_LABELS[nextStatus]}
                </button>
              );
            }

            return (
              <form key={nextStatus} action={formAction}>
                <input type="hidden" name="orderId" value={orderId} />
                <input type="hidden" name="nextStatus" value={nextStatus} />
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
                >
                  {pending
                    ? "Updating..."
                    : `Mark ${STATUS_LABELS[nextStatus]}`}
                </button>
              </form>
            );
          })}
        </div>
      ) : (
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="orderId" value={orderId} />
          <input type="hidden" name="nextStatus" value={pendingReasonFor} />

          <div>
            <label
              htmlFor="admin-order-reason"
              className="block text-xs font-medium text-slate-700"
            >
              Reason for {STATUS_LABELS[pendingReasonFor]}{" "}
              <span className="text-red-600">*</span>
            </label>
            <textarea
              id="admin-order-reason"
              name="reason"
              rows={2}
              required
              placeholder="Enter reason..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                : `Confirm ${STATUS_LABELS[pendingReasonFor]}`}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setPendingReasonFor(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
