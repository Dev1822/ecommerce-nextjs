"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  type ProductFormValues,
  productSchema,
} from "@/lib/validations/product.schema";

type FieldErrors = Partial<Record<keyof ProductFormValues, string>>;

export default function AddProductForm() {
  const [pending, setPending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      price: undefined,
      category: "electronics",
      stock: 10,
      imageUrl: "/images/product-phone.svg",
    },
  });

  async function onValid(data: ProductFormValues) {
    setPending(true);
    setStatusMessage(null);
    setServerErrors({});

    try {
      const response = await fetch("/api/products", {
        method: "POST",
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
        setStatusMessage({
          type: "error",
          text: payload.error ?? "Failed to create product.",
        });
        return;
      }

      setStatusMessage({
        type: "success",
        text: `Product "${payload.name}" (#${payload.id}) created via POST /api/products.`,
      });
      reset({
        name: "",
        description: "",
        price: undefined,
        category: "electronics",
        stock: 10,
        imageUrl: "/images/product-phone.svg",
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while creating product.",
      });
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
      {statusMessage && (
        <div
          role="alert"
          className={`rounded-lg px-4 py-3 text-sm font-medium ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
              : "bg-red-50 text-red-800 ring-1 ring-red-200"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-slate-700"
        >
          Product Name <span className="text-red-600">*</span>
        </label>
        <input
          id="name"
          type="text"
          aria-describedby={nameError ? "name-error" : undefined}
          {...register("name")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
        {nameError && (
          <p id="name-error" role="alert" className="mt-1 text-xs text-red-600">
            {nameError}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-slate-700"
        >
          Description <span className="text-red-600">*</span>
        </label>
        <textarea
          id="description"
          rows={3}
          aria-describedby={descriptionError ? "description-error" : undefined}
          {...register("description")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
        {descriptionError && (
          <p
            id="description-error"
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
            htmlFor="price"
            className="block text-sm font-medium text-slate-700"
          >
            Price ($) <span className="text-red-600">*</span>
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            aria-describedby={priceError ? "price-error" : undefined}
            {...register("price", { valueAsNumber: true })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {priceError && (
            <p
              id="price-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {priceError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-slate-700"
          >
            Category <span className="text-red-600">*</span>
          </label>
          <input
            id="category"
            type="text"
            aria-describedby={categoryError ? "category-error" : undefined}
            {...register("category")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {categoryError && (
            <p
              id="category-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {categoryError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="stock"
            className="block text-sm font-medium text-slate-700"
          >
            Stock Quantity <span className="text-red-600">*</span>
          </label>
          <input
            id="stock"
            type="number"
            aria-describedby={stockError ? "stock-error" : undefined}
            {...register("stock", { valueAsNumber: true })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {stockError && (
            <p
              id="stock-error"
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
          htmlFor="imageUrl"
          className="block text-sm font-medium text-slate-700"
        >
          Image URL <span className="text-red-600">*</span>
        </label>
        <input
          id="imageUrl"
          type="text"
          aria-describedby={imageUrlError ? "imageUrl-error" : undefined}
          {...register("imageUrl")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
        {imageUrlError && (
          <p
            id="imageUrl-error"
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
        {pending ? "Creating Product..." : "Create Product"}
      </button>
    </form>
  );
}
