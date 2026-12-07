"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  type ProductFormValues,
  productSchema,
} from "@/lib/validations/product.schema";
import type { Product } from "@/types/product";

type FieldErrors = Partial<Record<keyof ProductFormValues, string>>;

export default function EditProductForm({ product }: { product: Product }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      imageUrl: product.images[0] ?? "/images/product-phone.svg",
    },
  });

  async function onValid(data: ProductFormValues) {
    setPending(true);
    setErrorMessage(null);
    setServerErrors({});

    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = await response.json();

      if (!response.ok) {
        const details = (payload.details ?? {}) as Record<string, string[]>;
        setServerErrors({
          name: details.name?.[0],
          description: details.description?.[0],
          price: details.price?.[0],
          category: details.category?.[0],
          stock: details.stock?.[0],
          imageUrl: details.imageUrl?.[0],
        });
        setErrorMessage(payload.error ?? "Failed to update product.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Network error while updating product.");
    } finally {
      setPending(false);
    }
  }

  const nameError = errors.name?.message ?? serverErrors.name;
  const descriptionError =
    errors.description?.message ?? serverErrors.description;
  const priceError = errors.price?.message ?? serverErrors.price;
  const categoryError = errors.category?.message ?? serverErrors.category;
  const stockError = errors.stock?.message ?? serverErrors.stock;
  const imageUrlError = errors.imageUrl?.message ?? serverErrors.imageUrl;

  return (
    <form
      onSubmit={handleSubmit(onValid)}
      noValidate
      className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
    >
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200"
        >
          {errorMessage}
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
          type="text"
          aria-describedby={nameError ? "edit-name-error" : undefined}
          {...register("name")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
        {nameError && (
          <p
            id="edit-name-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {nameError}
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
          rows={3}
          aria-describedby={
            descriptionError ? "edit-description-error" : undefined
          }
          {...register("description")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
        {descriptionError && (
          <p
            id="edit-description-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {descriptionError}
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
            type="number"
            step="0.01"
            aria-describedby={priceError ? "edit-price-error" : undefined}
            {...register("price", { valueAsNumber: true })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {priceError && (
            <p
              id="edit-price-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {priceError}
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
            type="text"
            aria-describedby={categoryError ? "edit-category-error" : undefined}
            {...register("category")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {categoryError && (
            <p
              id="edit-category-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {categoryError}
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
            type="number"
            aria-describedby={stockError ? "edit-stock-error" : undefined}
            {...register("stock", { valueAsNumber: true })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {stockError && (
            <p
              id="edit-stock-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {stockError}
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
          type="text"
          aria-describedby={imageUrlError ? "edit-imageUrl-error" : undefined}
          {...register("imageUrl")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
        {imageUrlError && (
          <p
            id="edit-imageUrl-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {imageUrlError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Saving Changes..." : "Save Changes"}
      </button>
    </form>
  );
}
