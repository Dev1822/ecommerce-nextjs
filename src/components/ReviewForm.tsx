"use client";

import { useActionState } from "react";
import {
  deleteReviewAction,
  type ReviewActionState,
  saveReviewAction,
} from "@/actions/review.actions";

const initialState: ReviewActionState = {};

export default function ReviewForm({
  productId,
  existingReview,
}: {
  productId: string;
  existingReview?: { id: string; rating: number; comment: string } | null;
}) {
  const boundAction = saveReviewAction.bind(null, productId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  async function handleDelete() {
    if (!existingReview) return;
    await deleteReviewAction(existingReview.id, productId);
  }

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">
          {existingReview ? "Update Your Review" : "Write a Verified Review"}
        </h3>
        <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
          Verified Purchase
        </span>
      </div>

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

      <div>
        <label
          htmlFor="review-rating"
          className="block text-xs font-medium text-slate-700"
        >
          Rating (1–5)
        </label>
        <select
          id="review-rating"
          name="rating"
          defaultValue={existingReview?.rating ?? 5}
          className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
        >
          {[5, 4, 3, 2, 1].map((val) => (
            <option key={val} value={val}>
              {val} Star{val > 1 ? "s" : ""}
            </option>
          ))}
        </select>
        {state.fieldErrors?.rating && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {state.fieldErrors.rating}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="block text-xs font-medium text-slate-700"
        >
          Comment
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={3}
          defaultValue={existingReview?.comment ?? ""}
          placeholder="Share your experience with this product..."
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        {state.fieldErrors?.comment && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {state.fieldErrors.comment}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {pending
            ? "Saving..."
            : existingReview
              ? "Update Review"
              : "Submit Review"}
        </button>

        {existingReview && (
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg border border-red-300 px-4 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
          >
            Delete Review
          </button>
        )}
      </div>
    </form>
  );
}
