import { deleteReviewAction } from "@/actions/review.actions";
import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/Review";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await connectToDatabase();
  const reviews = await Review.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Admin — Reviews
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {reviews.length} customer reviews.
        </p>
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
            No reviews submitted yet.
          </div>
        ) : (
          reviews.map((review) => {
            const id = String(review._id);
            const productId = String(review.productId);
            const u = review.user as unknown as
              | { name?: string; email?: string }
              | undefined;

            async function handleDelete() {
              "use server";
              await deleteReviewAction(id, productId);
            }

            return (
              <div
                key={id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Product: {productId} &middot; ★ {review.rating}/5
                  </p>
                  <p className="text-xs text-slate-500">
                    By {u?.name ?? "Customer"} ({u?.email ?? ""})
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    {review.comment}
                  </p>
                </div>

                <form action={handleDelete}>
                  <button
                    type="submit"
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </form>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
