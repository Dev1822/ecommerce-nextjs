"use client";

import { startTransition, useActionState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  type CheckoutActionState,
  placeOrderAction,
} from "@/actions/order.actions";
import {
  shippingAddressSchema,
  type ShippingAddressValues,
} from "@/lib/validations/checkout.schema";

const initialState: CheckoutActionState = {};

export default function CheckoutForm({
  defaultName,
}: {
  defaultName?: string;
}) {
  const [state, formAction, pending] = useActionState(
    placeOrderAction,
    initialState
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingAddressValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: state.values?.fullName ?? defaultName ?? "",
      phone: state.values?.phone ?? "",
      addressLine: state.values?.addressLine ?? "",
      city: state.values?.city ?? "",
      state: state.values?.state ?? "",
      pincode: state.values?.pincode ?? "",
    },
  });

  function onValid(data: ShippingAddressValues) {
    const formData = new FormData();
    formData.set("fullName", data.fullName);
    formData.set("phone", data.phone);
    formData.set("addressLine", data.addressLine);
    formData.set("city", data.city);
    formData.set("state", data.state);
    formData.set("pincode", data.pincode);

    startTransition(() => {
      formAction(formData);
    });
  }

  const fullNameError = errors.fullName?.message ?? state.fieldErrors?.fullName;
  const phoneError = errors.phone?.message ?? state.fieldErrors?.phone;
  const addressError =
    errors.addressLine?.message ?? state.fieldErrors?.addressLine;
  const cityError = errors.city?.message ?? state.fieldErrors?.city;
  const stateError = errors.state?.message ?? state.fieldErrors?.state;
  const pincodeError = errors.pincode?.message ?? state.fieldErrors?.pincode;

  return (
    <form
      onSubmit={handleSubmit(onValid)}
      noValidate
      className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
    >
      <h2 className="text-lg font-semibold text-slate-900">
        Shipping Address (Cash on Delivery)
      </h2>

      {state.message && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200"
        >
          {state.message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="checkout-fullName"
            className="block text-sm font-medium text-slate-700"
          >
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="checkout-fullName"
            type="text"
            aria-describedby={fullNameError ? "fullName-error" : undefined}
            {...register("fullName")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {fullNameError && (
            <p
              id="fullName-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {fullNameError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="checkout-phone"
            className="block text-sm font-medium text-slate-700"
          >
            Phone <span className="text-red-600">*</span>
          </label>
          <input
            id="checkout-phone"
            type="tel"
            aria-describedby={phoneError ? "phone-error" : undefined}
            {...register("phone")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {phoneError && (
            <p
              id="phone-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {phoneError}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="checkout-addressLine"
          className="block text-sm font-medium text-slate-700"
        >
          Street Address <span className="text-red-600">*</span>
        </label>
        <input
          id="checkout-addressLine"
          type="text"
          aria-describedby={addressError ? "address-error" : undefined}
          {...register("addressLine")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {addressError && (
          <p
            id="address-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {addressError}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="checkout-city"
            className="block text-sm font-medium text-slate-700"
          >
            City <span className="text-red-600">*</span>
          </label>
          <input
            id="checkout-city"
            type="text"
            aria-describedby={cityError ? "city-error" : undefined}
            {...register("city")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {cityError && (
            <p
              id="city-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {cityError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="checkout-state"
            className="block text-sm font-medium text-slate-700"
          >
            State <span className="text-red-600">*</span>
          </label>
          <input
            id="checkout-state"
            type="text"
            aria-describedby={stateError ? "state-error" : undefined}
            {...register("state")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {stateError && (
            <p
              id="state-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {stateError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="checkout-pincode"
            className="block text-sm font-medium text-slate-700"
          >
            PIN / Postal Code <span className="text-red-600">*</span>
          </label>
          <input
            id="checkout-pincode"
            type="text"
            aria-describedby={pincodeError ? "pincode-error" : undefined}
            {...register("pincode")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {pincodeError && (
            <p
              id="pincode-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {pincodeError}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
        Payment Method: <strong>Cash on Delivery (COD)</strong>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-slate-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:opacity-50"
      >
        {pending ? "Placing Order..." : "Place Order"}
      </button>
    </form>
  );
}
