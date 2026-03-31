import { z } from "zod";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function identifierType(value: string): "email" | "phone" {
  return emailRegex.test(value) ? "email" : "phone";
}

export const signInSchema = z.object({
  identifier: z.string().min(1, "Email or phone is required"),
  password: z.string().min(1, "Password is required"),
});

export const signUpSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(7, "Phone number is too short"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["driver", "mechanic", "fleet_manager", "admin"]),
});

export const publicSignUpSchema = signUpSchema.extend({
  role: z.enum(["driver", "mechanic"]),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type PublicSignUpInput = z.infer<typeof publicSignUpSchema>;
