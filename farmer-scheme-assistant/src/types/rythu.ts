export type GovernmentLevel = "Central" | "Andhra Pradesh";

export type LandholdingType = "Owner" | "Tenant" | "Landless cultivator";

/**
 * Canonical scheme record used across the UI and designed to match
 * the planned n8n extraction, validation, and farmer-matching pipeline.
 */
export interface Scheme {
  id: string;
  name: string;
  description: string;
  governmentLevel: GovernmentLevel;
  category: string;
  eligibilityCriteria: string[];
  requiredDetails: string[];
  benefits: string;
  applicationInstructions: string[];
  officialSourceUrl: string;
  lastVerifiedDate: string; // ISO date string (YYYY-MM-DD)
  isFeatured?: boolean;
}

/**
 * Minimal farmer profile collected during registration.
 * Intentionally excludes sensitive fields (Aadhaar, bank details, passwords, uploads)
 * while providing enough context for future n8n eligibility matching and SMS/call alerts.
 */
export interface FarmerProfile {
  fullName: string;
  mobileNumber: string;
  village: string;
  district: string;
  landholdingType: LandholdingType;
  approximateLandArea: string;
  cropsGrown: string;
}
