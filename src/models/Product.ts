import mongoose, { Schema } from "mongoose";

const productSchema = new Schema(
  {
    _id: {
      type: Schema.Types.Mixed,
      default: () => new mongoose.Types.ObjectId(),
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    brand: {
      type: String,
      trim: true,
    },
    type: {
      type: Schema.Types.Mixed,
    },
    price: {
      type: Number,
      min: 0,
    },
    monthly_price: {
      type: Number,
      min: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    warranty_years: {
      type: Number,
    },
    available: {
      type: Boolean,
    },
    stock: {
      type: Number,
      default: 10,
      min: 0,
    },
    category: {
      type: String,
      trim: true,
      index: true,
    },
    subCategory: {
      type: String,
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "/images/product-phone.svg",
    },
    variants: {
      type: [
        new Schema(
          {
            id: String,
            name: String,
            color: String,
            price: Number,
            stock: Number,
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
