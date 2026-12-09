"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/auth";
import {
  deleteUserReview,
  upsertUserReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review.schema";

export type ReviewActionState = {
  success?: boolean;
  message?: string;
  fieldErrors?: {
    rating?: string;
    comment?: string;
  };
};

export async function saveReviewAction(
  productId: string,
  _prevState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, message: "Please sign in to submit a review." };
  }

  const parsed = reviewSchema.safeParse({
    rating: Number(formData.get("rating")),
    comment: String(formData.get("comment") ?? ""),
  });

  if (!parsed.success) {
    const errs = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: "Please fix the review errors below.",
      fieldErrors: {
        rating: errs.rating?.[0],
        comment: errs.comment?.[0],
      },
    };
  }

  const result = await upsertUserReview({
    userId: user.id,
    productId,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });

  if (!result.ok) {
    return { success: false, message: result.error };
  }

  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");
  revalidatePath("/admin/reviews");

  return { success: true, message: "Review saved successfully." };
}

export async function deleteReviewAction(
  reviewId: string,
  productId?: string
): Promise<{ success: boolean; message: string }> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, message: "Unauthorized." };
  }

  const result = await deleteUserReview({
    reviewId,
    actorId: user.id,
    actorRole: user.role,
  });

  if (!result.ok) {
    return { success: false, message: result.error };
  }

  const pid = productId ?? result.productId;
  revalidatePath(`/products/${pid}`);
  revalidatePath("/products");
  revalidatePath("/admin/reviews");

  return { success: true, message: "Review deleted." };
}
