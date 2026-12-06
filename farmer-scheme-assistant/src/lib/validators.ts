import { z } from "zod";

export const LANDHOLDING_TYPES = [
  "Owner",
  "Tenant",
  "Landless cultivator",
] as const;

export const GOVERNMENT_LEVELS = ["Central", "Andhra Pradesh"] as const;

export const VERIFICATION_STATUSES = [
  "verified",
  "pending",
  "rejected",
] as const;

export const uuidSchema = z.string().uuid("Invalid UUID format.");

export function normalizeMobileNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function normalizeCrops(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  return [];
}

export const createFarmerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name must be under 120 characters."),
  mobile_number: z
    .string()
    .trim()
    .transform(normalizeMobileNumber)
    .refine((val) => /^[6-9]\d{9}$/.test(val), {
      message: "Please enter a valid 10-digit Indian mobile number.",
    }),
  village: z
    .string()
    .trim()
    .min(2, "Village name must be at least 2 characters.")
    .max(120, "Village name must be under 120 characters."),
  district: z
    .string()
    .trim()
    .min(2, "District name must be at least 2 characters.")
    .max(120, "District name must be under 120 characters."),
  landholding_type: z.enum(LANDHOLDING_TYPES, {
    error: "Please select a valid landholding type.",
  }),
  land_area: z
    .union([z.number(), z.string()])
    .nullable()
    .optional()
    .transform((val) => {
      if (val === null || val === undefined || val === "") {
        return null;
      }
      const num = typeof val === "number" ? val : Number(String(val).trim());
      return Number.isFinite(num) ? num : NaN;
    })
    .refine(
      (val) =>
        val === null || (!Number.isNaN(val) && val >= 0 && val <= 10000),
      {
        message: "Land area must be a valid number between 0 and 10000 acres.",
      }
    ),
  crops: z
    .union([z.array(z.string()), z.string()])
    .nullable()
    .optional()
    .transform(normalizeCrops),
});

export const schemeEligibilitySchema = z.object({
  criteria: z.array(z.string().trim().min(1)).default([]),
  landholdingTypes: z.array(z.enum(LANDHOLDING_TYPES)).optional(),
  crops: z.array(z.string().trim().min(1)).optional(),
  minLandArea: z.number().min(0).nullable().optional(),
  maxLandArea: z.number().min(0).nullable().optional(),
  isFeatured: z.boolean().optional(),
});

export const createSchemeSchema = z.object({
  scheme_code: z
    .string()
    .trim()
    .min(3, "Scheme code must be at least 3 characters.")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Scheme code must be lowercase alphanumeric with hyphens."),
  name: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(2000),
  government_level: z.enum(GOVERNMENT_LEVELS),
  category: z.string().trim().min(2).max(100),
  eligibility: schemeEligibilitySchema.default({ criteria: [] }),
  requirements: z.array(z.string().trim().min(1)).default([]),
  benefits: z.string().trim().min(5).max(2000),
  application_process: z.union([
    z.string().trim().min(5),
    z.array(z.string().trim().min(1)).transform((arr) => arr.join("\n")),
  ]),
  official_url: z.string().trim().url("Official URL must be a valid URL."),
  verification_status: z.enum(VERIFICATION_STATUSES).default("pending"),
  last_verified_at: z.string().datetime().optional().nullable(),
});

export type CreateFarmerInput = z.infer<typeof createFarmerSchema>;
export type CreateSchemeInput = z.infer<typeof createSchemeSchema>;
