import ReviewForm from "@/components/ReviewForm";
import { getAuthenticatedUser } from "@/lib/auth";
import {
  getProductReviews,
  hasDeliveredPurchase,
} from "@/lib/services/review.service";

export default async function ProductReviews({
  productId,
  rating,
  numReviews,
}: {
  productId: string;
  rating: number;
  numReviews: number;
}) {
  const [reviews, user] = await Promise.all([
    getProductReviews(productId),
    getAuthenticatedUser(),
  ]);

  const canReview = user
    ? await hasDeliveredPurchase(user.id, productId)
    : false;
  const ownReview = user
    ? reviews.find((r) => r.userId === user.id) ?? null
    : null;

  return (
    <section className="space-y-6 rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Average Rating: ★ {rating} ({numReviews || reviews.length}{" "}
            {(numReviews || reviews.length) === 1 ? "review" : "reviews"})
          </p>
        </div>
      </div>

      {canReview ? (
        <ReviewForm productId={productId} existingReview={ownReview} />
      ) : (
        <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-600">
          Only customers with a delivered order for this product can leave a
          review.
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="text-sm text-slate-500">No reviews yet.</p>
      ) : (
        <div className="divide-y divide-slate-200">
          {reviews.map((review) => (
            <div key={review.id} className="py-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">
                    {review.userName}
                  </span>
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    Verified Buyer
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  ★ {review.rating} / 5
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
