import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const createFeedbackSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  eventName: z.string().trim().min(1, "Event name is required").max(150),
  rating: z.coerce.number().int().min(1, "Rating 1-5").max(5, "Rating 1-5"),
  comment: z.string().trim().max(1000).optional().or(z.literal("")),
  status: z.enum(["open", "resolved"]).optional(),
});

export const updateFeedbackSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    eventName: z.string().trim().min(1).max(150).optional(),
    rating: z.coerce.number().int().min(1).max(5).optional(),
    comment: z.string().trim().max(1000).optional().or(z.literal("")),
    status: z.enum(["open", "resolved"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
