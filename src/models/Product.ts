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
      default: 0,
      min: 0,
    },
    category: {
      type: String,
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "/images/product-phone.svg",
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
