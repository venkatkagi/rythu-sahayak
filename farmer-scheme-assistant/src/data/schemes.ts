import type { Scheme } from "@/types/rythu";

export interface HowItWorksStep {
  stepNumber: string;
  title: string;
  description: string;
  icon: "register" | "discover" | "notify";
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    stepNumber: "01",
    title: "Register Your Details",
    description:
      "Share simple details such as your crop type, landholding size, and mobile number in just a few minutes.",
    icon: "register",
  },
  {
    stepNumber: "02",
    title: "Find Eligible Schemes",
    description:
      "Discover central and state welfare schemes, crop insurance, and equipment subsidies suited to your farm.",
    icon: "discover",
  },
  {
    stepNumber: "03",
    title: "Get Updates Through Calls & SMS",
    description:
      "Receive clear application steps, deadline reminders, and benefit alerts directly on your mobile phone.",
    icon: "notify",
  },
];

/**
 * Sample scheme catalogue (7 schemes).
 * Kept separate from UI components so it can later be replaced by
 * an API endpoint fed by the n8n monitoring and validation workflow.
 */
export const SCHEMES_CATALOGUE: Scheme[] = [
  {
    id: "annadata-sukhibhava-pm-kisan",
    name: "Annadata Sukhibhava–PM KISAN",
    description:
      "Provides regular financial support directly to eligible farmer families to help cover seasonal crop inputs, seeds, and agricultural expenses.",
    governmentLevel: "Andhra Pradesh",
    category: "Income Support",
    eligibilityCriteria: [
      "Cultivating farmer families in Andhra Pradesh with valid land records or eligible cultivator status.",
      "Must be enrolled under PM KISAN / state farmer registry norms.",
      "Excludes institutional landholders and specified higher-income taxpaying categories.",
    ],
    requiredDetails: [
      "Farmer name and active mobile number",
      "Village, mandal, and district details",
      "Landholding / pattadar passbook reference",
    ],
    benefits:
      "Direct annual financial assistance in installments to support Kharif and Rabi cultivation expenses.",
    applicationInstructions: [
      "Visit your local Rythu Bharosa Kendra (RBK) / Village Secretariat with basic land details.",
      "Verify your farmer registration and mobile number with the village agriculture assistant.",
      "Confirm your enrollment status through official portal or RBK notice.",
    ],
    officialSourceUrl: "https://pmkisan.gov.in/",
    lastVerifiedDate: "2026-11-18",
    isFeatured: true,
  },
  {
    id: "pm-fasal-bima-yojana",
    name: "PM Fasal Bima Yojana",
    description:
      "Affordable crop insurance coverage protecting farmers from financial losses caused by unseasonal rainfall, drought, pests, or natural calamities.",
    governmentLevel: "Central",
    category: "Crop Insurance",
    eligibilityCriteria: [
      "All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.",
      "Available for both loanee farmers (through crop loans) and non-loanee farmers.",
    ],
    requiredDetails: [
      "Crop name and sown area details",
      "Village and district location",
      "Landholding or tenancy declaration",
    ],
    benefits:
      "Comprehensive risk cover from pre-sowing to post-harvest losses with low farmer premium rates (2% Kharif, 1.5% Rabi).",
    applicationInstructions: [
      "Check if your crop is notified for the current season at your local RBK or CSC.",
      "Submit your crop sowing details before the seasonal cut-off date.",
      "Keep your mobile number active for policy and claim status SMS updates.",
    ],
    officialSourceUrl: "https://pmfby.gov.in/",
    lastVerifiedDate: "2026-11-22",
    isFeatured: true,
  },
  {
    id: "micro-irrigation-subsidy",
    name: "Micro Irrigation Subsidy",
    description:
      "Financial assistance for installing water-saving drip and sprinkler irrigation systems to boost crop yield and lower water usage.",
    governmentLevel: "Andhra Pradesh",
    category: "Water & Equipment",
    eligibilityCriteria: [
      "Small, marginal, and other farmers cultivating horticulture or eligible field crops.",
      "Land must have an assured water source such as a borewell, open well, or canal connection.",
    ],
    requiredDetails: [
      "Land area and crop type",
      "Irrigation water source details",
      "Mobile number and village/district",
    ],
    benefits:
      "Substantial subsidy on drip and sprinkler irrigation equipment, reducing water usage and improving fertilizer efficiency.",
    applicationInstructions: [
      "Contact the mandal horticulture or micro-irrigation officer / RBK.",
      "Select an empaneled micro-irrigation system provider and submit land & crop details.",
      "Complete field inspection to receive subsidy approval.",
    ],
    officialSourceUrl: "https://pmksy.gov.in/",
    lastVerifiedDate: "2026-11-15",
    isFeatured: true,
  },
  {
    id: "kisan-credit-card",
    name: "Kisan Credit Card (KCC)",
    description:
      "Timely and affordable short-term credit facility for farmers to meet crop cultivation, post-harvest, and allied agricultural needs.",
    governmentLevel: "Central",
    category: "Credit & Loans",
    eligibilityCriteria: [
      "Owner-cultivators, tenant farmers, oral lessees, and sharecroppers.",
      "Farmers engaged in crop production, animal husbandry, or fisheries.",
    ],
    requiredDetails: [
      "Farmer name, village, and district",
      "Approximate land area and crops grown",
      "Mobile number for loan and renewal alerts",
    ],
    benefits:
      "Revolving credit limit at subsidized interest rates with interest subvention for prompt repayment.",
    applicationInstructions: [
      "Approach your nearest cooperative bank, regional rural bank, or public sector bank.",
      "Request the simplified KCC application form and provide cropping pattern details.",
      "Track approval and renewal dates via bank SMS alerts.",
    ],
    officialSourceUrl: "https://www.myscheme.gov.in/schemes/kcc",
    lastVerifiedDate: "2026-11-10",
    isFeatured: false,
  },
  {
    id: "interest-free-crop-loan-ap",
    name: "Interest-Free Crop Loan Scheme",
    description:
      "Interest subvention support for Andhra Pradesh farmers who repay their short-term crop loans on time within the stipulated period.",
    governmentLevel: "Andhra Pradesh",
    category: "Credit & Loans",
    eligibilityCriteria: [
      "Farmers in Andhra Pradesh who have availed crop loans up to the eligible threshold from recognized banks.",
      "Loan must be repaid within the due date to qualify for interest reimbursement.",
    ],
    requiredDetails: [
      "Crop loan account reference at bank/PACS",
      "Village and district details",
      "Registered mobile number",
    ],
    benefits:
      "Zero effective interest burden on timely repaid crop loans, reducing seasonal debt pressure.",
    applicationInstructions: [
      "Ensure your crop loan is recorded under the state crop-booking (e-Crop) database.",
      "Repay the principal amount before the seasonal deadline.",
      "Receive interest subsidy credit confirmation via SMS.",
    ],
    officialSourceUrl: "https://karshak.ap.gov.in/",
    lastVerifiedDate: "2026-11-12",
    isFeatured: false,
  },
  {
    id: "soil-health-card-scheme",
    name: "Soil Health Card Scheme",
    description:
      "Free soil testing and crop-wise nutrient recommendations to help farmers improve soil fertility and reduce unnecessary fertilizer costs.",
    governmentLevel: "Central",
    category: "Soil & Inputs",
    eligibilityCriteria: [
      "All farmers across India holding or cultivating agricultural land.",
      "No minimum landholding size required.",
    ],
    requiredDetails: [
      "Farmer name and mobile number",
      "Village, district, and survey/plot reference",
      "Planned crops for the upcoming season",
    ],
    benefits:
      "Detailed report on 12 soil parameters with tailored fertilizer and organic manure recommendations.",
    applicationInstructions: [
      "Request soil sample collection at your local Rythu Bharosa Kendra (RBK) or agriculture office.",
      "Collect your Soil Health Card after laboratory testing.",
      "Follow the recommended nutrient dosage for your next crop cycle.",
    ],
    officialSourceUrl: "https://soilhealth.dac.gov.in/",
    lastVerifiedDate: "2026-11-08",
    isFeatured: false,
  },
  {
    id: "smam-farm-mechanization",
    name: "Sub-Mission on Agricultural Mechanization (SMAM)",
    description:
      "Subsidy support for purchasing modern farm machinery such as power tillers, sprayers, harvesters, and custom hiring equipment.",
    governmentLevel: "Central",
    category: "Machinery & Equipment",
    eligibilityCriteria: [
      "Individual farmers, especially small and marginal farmers, as well as farmer producer organizations (FPOs).",
      "Priority support for smallholders and women farmers.",
    ],
    requiredDetails: [
      "Farmer category and landholding size",
      "Type of machinery or implement needed",
      "Village, district, and mobile number",
    ],
    benefits:
      "40% to 50% financial subsidy on approved agricultural machinery and implements.",
    applicationInstructions: [
      "Check available machinery subsidies for your district at the agriculture office or RBK.",
      "Submit your machinery request during the open application window.",
      "Purchase approved equipment after receiving sanction confirmation.",
    ],
    officialSourceUrl: "https://agrimachinery.nic.in/",
    lastVerifiedDate: "2026-11-20",
    isFeatured: false,
  },
];
