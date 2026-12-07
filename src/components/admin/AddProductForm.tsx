"use client";

import { startTransition, useActionState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  createProductAction,
  type CreateProductState,
} from "@/app/(store)/products/actions";
import {
  type ProductFormValues,
  productSchema,
} from "@/lib/validations/product.schema";

const initialState: CreateProductState = {};

export default function AddProductForm() {
  const [state, formAction, pending] = useActionState(
    createProductAction,
    initialState
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: state.values?.name ?? "",
      description: state.values?.description ?? "",
      price: state.values?.price ? Number(state.values.price) : undefined,
      category: state.values?.category ?? "electronics",
      stock: state.values?.stock ? Number(state.values.stock) : 10,
      imageUrl: state.values?.imageUrl ?? "/images/product-phone.svg",
    },
  });

  useEffect(() => {
    if (state.success) {
      reset({
        name: "",
        description: "",
        price: undefined,
        category: "electronics",
        stock: 10,
        imageUrl: "/images/product-phone.svg",
      });
    }
  }, [state.success, reset]);

  function onValid(data: ProductFormValues) {
    const formData = new FormData();
    formData.set("name", data.name);
    formData.set("description", data.description);
    formData.set("price", String(data.price));
    formData.set("category", data.category);
    formData.set("stock", String(data.stock));
    formData.set("imageUrl", data.imageUrl);

    startTransition(() => {
      formAction(formData);
    });
  }

  const nameError = errors.name?.message ?? state.errors?.name;
  const descriptionError =
    errors.description?.message ?? state.errors?.description;
  const priceError = errors.price?.message ?? state.errors?.price;
  const categoryError = errors.category?.message ?? state.errors?.category;
  const stockError = errors.stock?.message ?? state.errors?.stock;
  const imageUrlError = errors.imageUrl?.message ?? state.errors?.imageUrl;

  return (
    <form
      onSubmit={handleSubmit(onValid)}
      noValidate
      className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
    >
      {state.message && (
        <div
          role="alert"
          className={`rounded-lg px-4 py-3 text-sm font-medium ${
            state.success
              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
              : "bg-red-50 text-red-800 ring-1 ring-red-200"
          }`}
        >
          {state.message}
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
