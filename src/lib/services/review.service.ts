import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { buildProductIdQuery } from "@/lib/serialize-product";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review from "@/models/Review";

export type ReviewDTO = {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export async function getProductReviews(
  productId: string
): Promise<ReviewDTO[]> {
  await connectToDatabase();
  const docs = await Review.find({ productId })
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) => {
    const userObj = doc.user as unknown as
      | { _id?: unknown; name?: string }
      | undefined;
    return {
      id: String(doc._id),
      productId: String(doc.productId),
      userId: String(userObj?._id ?? doc.user),
      userName: userObj?.name ?? "Customer",
      rating: Number(doc.rating),
      comment: String(doc.comment),
      createdAt: doc.createdAt
        ? new Date(doc.createdAt).toISOString()
        : new Date().toISOString(),
    };
  });
}

export async function hasDeliveredPurchase(
  userId: string,
  productId: string
): Promise<boolean> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return false;
  await connectToDatabase();
  const found = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.productId": productId,
  });
  return Boolean(found);
}

export async function recalculateProductRating(productId: string): Promise<void> {
  await connectToDatabase();
  const stats = await Review.aggregate<{
    _id: string;
    avgRating: number;
    count: number;
  }>([
    { $match: { productId } },
    {
      $group: {
        _id: "$productId",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0]?.avgRating
    ? Number(stats[0].avgRating.toFixed(1))
    : 0;
  const count = stats[0]?.count ?? 0;

  await Product.findOneAndUpdate(buildProductIdQuery(productId), {
    $set: { rating: avg, numReviews: count },
  });
}

export async function upsertUserReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const { userId, productId, rating, comment } = params;
  const verified = await hasDeliveredPurchase(userId, productId);

  if (!verified) {
    return {
      ok: false,
      error: "Only customers with a delivered order for this product can review it.",
    };
  }

  await connectToDatabase();
  await Review.findOneAndUpdate(
    { productId, user: userId },
    { rating, comment },
    { upsert: true, new: true }
  );

  await recalculateProductRating(productId);
  return { ok: true };
}

export async function deleteUserReview(params: {
  reviewId: string;
  actorId: string;
  actorRole: "USER" | "ADMIN";
}): Promise<{ ok: true; productId: string } | { ok: false; error: string }> {
  const { reviewId, actorId, actorRole } = params;
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { ok: false, error: "Review not found." };
  }

  await connectToDatabase();
  const review = await Review.findById(reviewId).lean();
  if (!review) {
    return { ok: false, error: "Review not found." };
  }

  if (actorRole !== "ADMIN" && String(review.user) !== actorId) {
    return { ok: false, error: "You can only delete your own review." };
  }

  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(String(review.productId));

  return { ok: true, productId: String(review.productId) };
}
