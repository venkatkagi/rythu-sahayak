export type GovernmentLevel = "Central" | "Andhra Pradesh";

export type LandholdingType = "Owner" | "Tenant" | "Landless cultivator";

export type VerificationStatus = "verified" | "pending" | "rejected";

export interface SchemeEligibilityMeta {
  criteria: string[];
  landholdingTypes?: LandholdingType[];
  crops?: string[];
  minLandArea?: number | null;
  maxLandArea?: number | null;
  isFeatured?: boolean;
}

/**
 * Canonical scheme record used across the UI and designed to match
 * the planned n8n extraction, validation, and farmer-matching pipeline.
 */
export interface Scheme {
  id: string; // scheme_code for stable URLs and UI keys
  uuid?: string; // PostgreSQL UUID primary key
  schemeCode?: string;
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
  verificationStatus?: VerificationStatus;
  isFeatured?: boolean;
  eligibilityMeta?: SchemeEligibilityMeta;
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
