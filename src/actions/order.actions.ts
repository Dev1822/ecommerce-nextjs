"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkAdminAccess, getAuthenticatedUser } from "@/lib/auth";
import {
  placeOrderForUser,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import {
  shippingAddressSchema,
  type ShippingAddressValues,
} from "@/lib/validations/checkout.schema";
import { orderTransitionSchema } from "@/lib/validations/order.schema";

export type CheckoutActionState = {
  success?: boolean;
  message?: string;
  fieldErrors?: Partial<Record<keyof ShippingAddressValues, string>>;
  values?: Partial<ShippingAddressValues>;
};

export async function placeOrderAction(
  _prevState: CheckoutActionState,
  formData: FormData
): Promise<CheckoutActionState> {
  const values: ShippingAddressValues = {
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    addressLine: String(formData.get("addressLine") ?? ""),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    pincode: String(formData.get("pincode") ?? ""),
  };

  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?callbackUrl=/checkout");
  }

  const parsed = shippingAddressSchema.safeParse(values);
  if (!parsed.success) {
    const errs = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: "Please fix the shipping address errors below.",
      fieldErrors: {
        fullName: errs.fullName?.[0],
        phone: errs.phone?.[0],
        addressLine: errs.addressLine?.[0],
        city: errs.city?.[0],
        state: errs.state?.[0],
        pincode: errs.pincode?.[0],
      },
      values,
    };
  }

  let orderId: string | null = null;
  try {
    const result = await placeOrderForUser(user.id, parsed.data);
    if (!result.ok) {
      return {
        success: false,
        message: result.error,
        values,
      };
    }
    orderId = result.orderId;
  } catch (error) {
    console.error("placeOrderAction error:", error);
    return {
      success: false,
      message: "Unable to place order right now. Please try again.",
      values,
    };
  }

  revalidatePath("/orders");
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");

  redirect(`/orders/${orderId}/success`);
}

export type TransitionActionState = {
  success?: boolean;
  message?: string;
};

export async function userOrderTransitionAction(
  _prevState: TransitionActionState,
  formData: FormData
): Promise<TransitionActionState> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, message: "Please sign in first." };
  }

  const parsed = orderTransitionSchema.safeParse({
    orderId: formData.get("orderId"),
    nextStatus: formData.get("nextStatus"),
    reason: formData.get("reason") ?? undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid order request.",
    };
  }

  const result = await transitionOrderStatus({
    orderId: parsed.data.orderId,
    actorId: user.id,
    actorRole: "USER",
    nextStatus: parsed.data.nextStatus,
    reason: parsed.data.reason,
  });

  if (!result.ok) {
    return { success: false, message: result.error };
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${parsed.data.orderId}`);
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  for (const pid of result.productIds) {
    revalidatePath(`/products/${pid}`);
  }

  return {
    success: true,
    message: `Order updated to ${result.status}.`,
  };
}

export async function adminOrderTransitionAction(
  _prevState: TransitionActionState,
  formData: FormData
): Promise<TransitionActionState> {
  const access = await checkAdminAccess();
  if (!access.authorized) {
    return { success: false, message: access.error };
  }

  const parsed = orderTransitionSchema.safeParse({
    orderId: formData.get("orderId"),
    nextStatus: formData.get("nextStatus"),
    reason: formData.get("reason") ?? undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid order request.",
    };
  }

  const result = await transitionOrderStatus({
    orderId: parsed.data.orderId,
    actorId: access.user.id,
    actorRole: "ADMIN",
    nextStatus: parsed.data.nextStatus,
    reason: parsed.data.reason,
  });

  if (!result.ok) {
    return { success: false, message: result.error };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  revalidatePath("/orders");
  revalidatePath(`/orders/${parsed.data.orderId}`);
  for (const pid of result.productIds) {
    revalidatePath(`/products/${pid}`);
  }

  return {
    success: true,
    message: `Order updated to ${result.status}.`,
  };
}
