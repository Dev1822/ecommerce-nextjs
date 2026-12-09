import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(20, "Phone number is too long."),
  addressLine: z.string().trim().min(5, "Street address is required."),
  city: z.string().trim().min(2, "City is required."),
  state: z.string().trim().min(2, "State is required."),
  pincode: z
    .string()
    .trim()
    .min(4, "Postal / PIN code is required.")
    .max(12, "Postal / PIN code is too long."),
});

export type ShippingAddressValues = z.infer<typeof shippingAddressSchema>;
