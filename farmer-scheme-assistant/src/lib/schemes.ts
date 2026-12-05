import { SCHEMES_CATALOGUE } from "@/data/schemes";
import type { GovernmentLevel, Scheme } from "@/types/rythu";

/**
 * Data-access layer for schemes.
 * Components read through these helpers so mock data can be swapped
 * for a backend API or n8n-synced store with minimal changes.
 */
export function getAllSchemes(): Scheme[] {
  return SCHEMES_CATALOGUE;
}

export function getFeaturedSchemes(): Scheme[] {
  return SCHEMES_CATALOGUE.filter((scheme) => scheme.isFeatured).slice(0, 3);
}

export function getSchemeCategories(): string[] {
  return Array.from(new Set(SCHEMES_CATALOGUE.map((scheme) => scheme.category)));
}

export function filterSchemes(options: {
  query?: string;
  governmentLevel?: GovernmentLevel | "All";
  category?: string | "All";
}): Scheme[] {
  const normalizedQuery = options.query?.trim().toLowerCase() ?? "";

  return SCHEMES_CATALOGUE.filter((scheme) => {
    if (
      options.governmentLevel &&
      options.governmentLevel !== "All" &&
      scheme.governmentLevel !== options.governmentLevel
    ) {
      return false;
    }

    if (
      options.category &&
      options.category !== "All" &&
      scheme.category !== options.category
    ) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      scheme.name.toLowerCase().includes(normalizedQuery) ||
      scheme.description.toLowerCase().includes(normalizedQuery) ||
      scheme.category.toLowerCase().includes(normalizedQuery) ||
      scheme.benefits.toLowerCase().includes(normalizedQuery)
    );
  });
}
