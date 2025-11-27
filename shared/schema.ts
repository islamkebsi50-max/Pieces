import { z } from "zod";

export const vehicles = {
  id: "integer",
  make: "text",
  model: "text",
  year: "integer",
  engine_type: "text",
};

export const parts = {
  id: "integer",
  name: "text",
  description: "text",
  price: "real",
  image_url: "text",
  category: "text",
  stock: "integer",
  oem_number: "text",
};

export const compatibility = {
  part_id: "integer",
  vehicle_id: "integer",
};

export const orders = {
  id: "integer",
  customer_name: "text",
  customer_email: "text",
  customer_phone: "text",
  shipping_address: "text",
  city: "text",
  state: "text",
  zip_code: "text",
  total: "real",
  status: "text",
  created_at: "text",
};

export const orderItems = {
  id: "integer",
  order_id: "integer",
  part_id: "integer",
  quantity: "integer",
  price: "real",
};

export const insertVehicleSchema = z.object({
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  year: z.number().int().min(1900).max(2030),
  engine_type: z.string().min(1, "Engine type is required"),
});

export const insertPartSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().positive("Price must be positive"),
  image_url: z.string().optional().default(""),
  category: z.string().min(1, "Category is required"),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  oem_number: z.string().min(1, "OEM number is required"),
});

export const insertCompatibilitySchema = z.object({
  part_id: z.number().int().positive(),
  vehicle_id: z.number().int().positive(),
});

export const insertOrderSchema = z.object({
  customer_name: z.string().min(1, "Name is required"),
  customer_email: z.string().email("Valid email is required"),
  customer_phone: z.string().min(10, "Phone number is required"),
  shipping_address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zip_code: z.string().min(5, "Valid ZIP code is required"),
  total: z.number().positive(),
  status: z.string().default("pending"),
});

export const insertOrderItemSchema = z.object({
  order_id: z.number().int().positive(),
  part_id: z.number().int().positive(),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
});

export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type InsertPart = z.infer<typeof insertPartSchema>;
export type InsertCompatibility = z.infer<typeof insertCompatibilitySchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;

export type Vehicle = InsertVehicle & { id: number };
export type Part = InsertPart & { id: number };
export type Compatibility = InsertCompatibility;
export type Order = InsertOrder & { id: number; created_at: string };
export type OrderItem = InsertOrderItem & { id: number };

export type PartWithCompatibility = Part & {
  compatibleVehicles: Vehicle[];
};

export type CartItem = {
  part: Part;
  quantity: number;
};

export const CATEGORIES = [
  "Engine Parts",
  "Brakes",
  "Filters",
  "Electrical",
  "Suspension",
  "Transmission",
  "Exhaust",
  "Cooling",
  "Fuel System",
  "Body Parts",
] as const;

export type Category = typeof CATEGORIES[number];
