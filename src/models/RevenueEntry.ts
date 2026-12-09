import mongoose, { Schema } from "mongoose";

const revenueEntrySchema = new Schema(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

revenueEntrySchema.index({ createdAt: 1 });

const RevenueEntry =
  mongoose.models.RevenueEntry ||
  mongoose.model("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;
