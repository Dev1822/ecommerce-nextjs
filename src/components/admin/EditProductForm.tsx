"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  type ProductActionState,
  updateProductAction,
} from "@/app/admin/actions";
import type { Product } from "@/types/product";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? "Saving Changes..." : "Save Changes"}
    </button>
  );
}

export default function EditProductForm({ product }: { product: Product }) {
  const initialState: ProductActionState = {
    values: {
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      stock: String(product.stock),
      imageUrl: product.images[0] ?? "/images/product-phone.svg",
    },
  };

  const boundUpdateAction = updateProductAction.bind(null, product.id);
  const [state, formAction] = useActionState(boundUpdateAction, initialState);

  const values = state.values ?? initialState.values!;

  return (
    <form
      action={formAction}
      noValidate
      className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
    >
      {state.message && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200"
        >
          {state.message}
        </div>
      )}

      <div>
        <label
          htmlFor="edit-name"
          className="block text-sm font-medium text-slate-700"
        >
          Product Name <span className="text-red-600">*</span>
        </label>
        <input
          id="edit-name"
          name="name"
          type="text"
          defaultValue={values.name}
          aria-describedby={state.errors?.name ? "edit-name-error" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
        {state.errors?.name && (
          <p
            id="edit-name-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {state.errors.name}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="edit-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description <span className="text-red-600">*</span>
        </label>
        <textarea
          id="edit-description"
          name="description"
          rows={3}
          defaultValue={values.description}
          aria-describedby={
            state.errors?.description ? "edit-description-error" : undefined
          }
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
        {state.errors?.description && (
          <p
            id="edit-description-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {state.errors.description}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="edit-price"
            className="block text-sm font-medium text-slate-700"
          >
            Price ($) <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-price"
            name="price"
            type="number"
            step="0.01"
            defaultValue={values.price}
            aria-describedby={
              state.errors?.price ? "edit-price-error" : undefined
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {state.errors?.price && (
            <p
              id="edit-price-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {state.errors.price}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-category"
            name="category"
            type="text"
            defaultValue={values.category}
            aria-describedby={
              state.errors?.category ? "edit-category-error" : undefined
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {state.errors?.category && (
            <p
              id="edit-category-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {state.errors.category}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-stock"
            className="block text-sm font-medium text-slate-700"
          >
            Stock Quantity <span className="text-red-600">*</span>
          </label>
          <input
            id="edit-stock"
            name="stock"
            type="number"
            defaultValue={values.stock}
            aria-describedby={
              state.errors?.stock ? "edit-stock-error" : undefined
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {state.errors?.stock && (
            <p
              id="edit-stock-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {state.errors.stock}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="edit-imageUrl"
          className="block text-sm font-medium text-slate-700"
        >
          Image URL <span className="text-red-600">*</span>
        </label>
        <input
          id="edit-imageUrl"
          name="imageUrl"
          type="text"
          defaultValue={values.imageUrl}
          aria-describedby={
            state.errors?.imageUrl ? "edit-imageUrl-error" : undefined
          }
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
        {state.errors?.imageUrl && (
          <p
            id="edit-imageUrl-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {state.errors.imageUrl}
          </p>
        )}
      </div>

      <SubmitButton />
    </form>
  );
}
