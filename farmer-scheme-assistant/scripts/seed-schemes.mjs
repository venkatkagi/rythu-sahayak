import fs from "fs";
import path from "path";
import { Pool } from "pg";

const envPath = path.resolve(process.cwd(), ".env.local");
const env = Object.fromEntries(
  fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const idx = l.indexOf("=");
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
    })
);

const pool = new Pool({
  host: env.DB_HOST,
  port: Number(env.DB_PORT || 5432),
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
});

const INITIAL_SCHEMES = [
  {
    scheme_code: "annadata-sukhibhava-pm-kisan",
    name: "Annadata Sukhibhava–PM KISAN",
    description:
      "Provides regular financial support directly to eligible farmer families to help cover seasonal crop inputs, seeds, and agricultural expenses.",
    government_level: "Andhra Pradesh",
    category: "Income Support",
    eligibility: {
      criteria: [
        "Cultivating farmer families in Andhra Pradesh with valid land records or eligible cultivator status.",
        "Must be enrolled under PM KISAN / state farmer registry norms.",
        "Excludes institutional landholders and specified higher-income taxpaying categories.",
      ],
      landholdingTypes: ["Owner", "Tenant"],
      crops: [],
      minLandArea: 0,
      maxLandArea: null,
      isFeatured: true,
    },
    requirements: [
      "Farmer name and active mobile number",
      "Village, mandal, and district details",
      "Landholding / pattadar passbook reference",
    ],
    benefits:
      "Direct annual financial assistance in installments to support Kharif and Rabi cultivation expenses.",
    application_process: [
      "Visit your local Rythu Bharosa Kendra (RBK) / Village Secretariat with basic land details.",
      "Verify your farmer registration and mobile number with the village agriculture assistant.",
      "Confirm your enrollment status through official portal or RBK notice.",
    ].join("\n"),
    official_url: "https://pmkisan.gov.in/",
    verification_status: "verified",
    last_verified_at: "2026-11-18T00:00:00Z",
  },
  {
    scheme_code: "pm-fasal-bima-yojana",
    name: "PM Fasal Bima Yojana",
    description:
      "Affordable crop insurance coverage protecting farmers from financial losses caused by unseasonal rainfall, drought, pests, or natural calamities.",
    government_level: "Central",
    category: "Crop Insurance",
    eligibility: {
      criteria: [
        "All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.",
        "Available for both loanee farmers (through crop loans) and non-loanee farmers.",
      ],
      landholdingTypes: ["Owner", "Tenant", "Landless cultivator"],
      crops: ["Paddy", "Cotton", "Chilli", "Groundnut", "Maize", "Pulses"],
      minLandArea: 0,
      maxLandArea: null,
      isFeatured: true,
    },
    requirements: [
      "Crop name and sown area details",
      "Village and district location",
      "Landholding or tenancy declaration",
    ],
    benefits:
      "Comprehensive risk cover from pre-sowing to post-harvest losses with low farmer premium rates (2% Kharif, 1.5% Rabi).",
    application_process: [
      "Check if your crop is notified for the current season at your local RBK or CSC.",
      "Submit your crop sowing details before the seasonal cut-off date.",
      "Keep your mobile number active for policy and claim status SMS updates.",
    ].join("\n"),
    official_url: "https://pmfby.gov.in/",
    verification_status: "verified",
    last_verified_at: "2026-11-22T00:00:00Z",
  },
  {
    scheme_code: "micro-irrigation-subsidy",
    name: "Micro Irrigation Subsidy",
    description:
      "Financial assistance for installing water-saving drip and sprinkler irrigation systems to boost crop yield and lower water usage.",
    government_level: "Andhra Pradesh",
    category: "Water & Equipment",
    eligibility: {
      criteria: [
        "Small, marginal, and other farmers cultivating horticulture or eligible field crops.",
        "Land must have an assured water source such as a borewell, open well, or canal connection.",
      ],
      landholdingTypes: ["Owner", "Tenant"],
      crops: ["Chilli", "Cotton", "Horticulture", "Vegetables", "Groundnut", "Mango", "Banana"],
      minLandArea: 0.25,
      maxLandArea: null,
      isFeatured: true,
    },
    requirements: [
      "Land area and crop type",
      "Irrigation water source details",
      "Mobile number and village/district",
    ],
    benefits:
      "Substantial subsidy on drip and sprinkler irrigation equipment, reducing water usage and improving fertilizer efficiency.",
    application_process: [
      "Contact the mandal horticulture or micro-irrigation officer / RBK.",
      "Select an empaneled micro-irrigation system provider and submit land & crop details.",
      "Complete field inspection to receive subsidy approval.",
    ].join("\n"),
    official_url: "https://pmksy.gov.in/",
    verification_status: "verified",
    last_verified_at: "2026-11-15T00:00:00Z",
  },
  {
    scheme_code: "kisan-credit-card",
    name: "Kisan Credit Card (KCC)",
    description:
      "Timely and affordable short-term credit facility for farmers to meet crop cultivation, post-harvest, and allied agricultural needs.",
    government_level: "Central",
    category: "Credit & Loans",
    eligibility: {
      criteria: [
        "Owner-cultivators, tenant farmers, oral lessees, and sharecroppers.",
        "Farmers engaged in crop production, animal husbandry, or fisheries.",
      ],
      landholdingTypes: ["Owner", "Tenant", "Landless cultivator"],
      crops: [],
      minLandArea: 0,
      maxLandArea: null,
      isFeatured: false,
    },
    requirements: [
      "Farmer name, village, and district",
      "Approximate land area and crops grown",
      "Mobile number for loan and renewal alerts",
    ],
    benefits:
      "Revolving credit limit at subsidized interest rates with interest subvention for prompt repayment.",
    application_process: [
      "Approach your nearest cooperative bank, regional rural bank, or public sector bank.",
      "Request the simplified KCC application form and provide cropping pattern details.",
      "Track approval and renewal dates via bank SMS alerts.",
    ].join("\n"),
    official_url: "https://www.myscheme.gov.in/schemes/kcc",
    verification_status: "verified",
    last_verified_at: "2026-11-10T00:00:00Z",
  },
  {
    scheme_code: "interest-free-crop-loan-ap",
    name: "Interest-Free Crop Loan Scheme",
    description:
      "Interest subvention support for Andhra Pradesh farmers who repay their short-term crop loans on time within the stipulated period.",
    government_level: "Andhra Pradesh",
    category: "Credit & Loans",
    eligibility: {
      criteria: [
        "Farmers in Andhra Pradesh who have availed crop loans up to the eligible threshold from recognized banks.",
        "Loan must be repaid within the due date to qualify for interest reimbursement.",
      ],
      landholdingTypes: ["Owner", "Tenant"],
      crops: ["Paddy", "Cotton", "Maize", "Groundnut", "Pulses"],
      minLandArea: 0,
      maxLandArea: null,
      isFeatured: false,
    },
    requirements: [
      "Crop loan account reference at bank/PACS",
      "Village and district details",
      "Registered mobile number",
    ],
    benefits:
      "Zero effective interest burden on timely repaid crop loans, reducing seasonal debt pressure.",
    application_process: [
      "Ensure your crop loan is recorded under the state crop-booking (e-Crop) database.",
      "Repay the principal amount before the seasonal deadline.",
      "Receive interest subsidy credit confirmation via SMS.",
    ].join("\n"),
    official_url: "https://karshak.ap.gov.in/",
    verification_status: "verified",
    last_verified_at: "2026-11-12T00:00:00Z",
  },
  {
    scheme_code: "soil-health-card-scheme",
    name: "Soil Health Card Scheme",
    description:
      "Free soil testing and crop-wise nutrient recommendations to help farmers improve soil fertility and reduce unnecessary fertilizer costs.",
    government_level: "Central",
    category: "Soil & Inputs",
    eligibility: {
      criteria: [
        "All farmers across India holding or cultivating agricultural land.",
        "No minimum landholding size required.",
      ],
      landholdingTypes: ["Owner", "Tenant"],
      crops: [],
      minLandArea: 0,
      maxLandArea: null,
      isFeatured: false,
    },
    requirements: [
      "Farmer name and mobile number",
      "Village, district, and survey/plot reference",
      "Planned crops for the upcoming season",
    ],
    benefits:
      "Detailed report on 12 soil parameters with tailored fertilizer and organic manure recommendations.",
    application_process: [
      "Request soil sample collection at your local Rythu Bharosa Kendra (RBK) or agriculture office.",
      "Collect your Soil Health Card after laboratory testing.",
      "Follow the recommended nutrient dosage for your next crop cycle.",
    ].join("\n"),
    official_url: "https://soilhealth.dac.gov.in/",
    verification_status: "verified",
    last_verified_at: "2026-11-08T00:00:00Z",
  },
  {
    scheme_code: "smam-farm-mechanization",
    name: "Sub-Mission on Agricultural Mechanization (SMAM)",
    description:
      "Subsidy support for purchasing modern farm machinery such as power tillers, sprayers, harvesters, and custom hiring equipment.",
    government_level: "Central",
    category: "Machinery & Equipment",
    eligibility: {
      criteria: [
        "Individual farmers, especially small and marginal farmers, as well as farmer producer organizations (FPOs).",
        "Priority support for smallholders and women farmers.",
      ],
      landholdingTypes: ["Owner", "Tenant"],
      crops: [],
      minLandArea: 0.5,
      maxLandArea: null,
      isFeatured: false,
    },
    requirements: [
      "Farmer category and landholding size",
      "Type of machinery or implement needed",
      "Village, district, and mobile number",
    ],
    benefits:
      "40% to 50% financial subsidy on approved agricultural machinery and implements.",
    application_process: [
      "Check available machinery subsidies for your district at the agriculture office or RBK.",
      "Submit your machinery request during the open application window.",
      "Purchase approved equipment after receiving sanction confirmation.",
    ].join("\n"),
    official_url: "https://agrimachinery.nic.in/",
    verification_status: "verified",
    last_verified_at: "2026-11-20T00:00:00Z",
  },
];

async function seed() {
  for (const s of INITIAL_SCHEMES) {
    const existing = await pool.query(
      "SELECT id FROM schemes WHERE scheme_code = $1 LIMIT 1",
      [s.scheme_code]
    );
    if (existing.rows.length > 0) {
      continue;
    }

    await pool.query(
      `INSERT INTO schemes (
        scheme_code, name, description, government_level, category,
        eligibility, requirements, benefits, application_process,
        official_url, verification_status, last_verified_at
      )
      VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, $11, $12)`,
      [
        s.scheme_code,
        s.name,
        s.description,
        s.government_level,
        s.category,
        JSON.stringify(s.eligibility),
        s.requirements,
        s.benefits,
        s.application_process,
        s.official_url,
        s.verification_status,
        s.last_verified_at,
      ]
    );
  }

  const count = await pool.query("SELECT COUNT(*)::int AS total FROM schemes");
  console.log("Schemes seeded. Total rows in schemes:", count.rows[0].total);
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
