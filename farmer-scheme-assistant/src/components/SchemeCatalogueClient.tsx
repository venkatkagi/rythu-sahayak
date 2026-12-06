"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { GovernmentLevel, Scheme } from "@/types/rythu";
import { ArrowRightIcon } from "./Icons";

interface SchemeCatalogueClientProps {
  initialSelectedSchemeId?: string;
}

const GOVERNMENT_LEVELS: Array<GovernmentLevel | "All"> = [
  "All",
  "Central",
  "Andhra Pradesh",
];

export function SchemeCatalogueClient({
  initialSelectedSchemeId,
}: SchemeCatalogueClientProps) {
  const [query, setQuery] = useState("");
  const [governmentLevel, setGovernmentLevel] = useState<
    GovernmentLevel | "All"
  >("All");
  const [category, setCategory] = useState<string>("All");

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(
    initialSelectedSchemeId ?? null
  );

  const fetchSchemes = useCallback(
    async (signal?: AbortSignal) => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const params = new URLSearchParams();
        if (query.trim()) {
          params.set("q", query.trim());
        }
        if (governmentLevel !== "All") {
          params.set("governmentLevel", governmentLevel);
        }
        if (category !== "All") {
          params.set("category", category);
        }
        params.set("limit", "50");

        const response = await fetch(`/api/schemes?${params.toString()}`, {
          signal,
        });

        const payload = (await response.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          schemes?: Scheme[];
          categories?: string[];
          pagination?: { total: number };
        } | null;

        if (!response.ok || !payload?.success || !payload.schemes) {
          setErrorMessage(
            payload?.message ?? "Unable to load schemes from the database."
          );
          return;
        }

        setSchemes(payload.schemes);
        setCategories(payload.categories ?? []);
        setTotalCount(payload.pagination?.total ?? payload.schemes.length);
        setExpandedId((prev) => {
          if (
            prev &&
            payload.schemes?.some((scheme) => scheme.id === prev)
          ) {
            return prev;
          }
          if (
            initialSelectedSchemeId &&
            payload.schemes?.some((s) => s.id === initialSelectedSchemeId)
          ) {
            return initialSelectedSchemeId;
          }
          return payload.schemes?.[0]?.id ?? null;
        });
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === "AbortError") {
          return;
        }
        setErrorMessage(
          "Could not connect to the local schemes service. Please try again."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [query, governmentLevel, category, initialSelectedSchemeId]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void fetchSchemes(controller.signal);
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchSchemes]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-[0_8px_28px_-14px_rgba(20,69,47,0.1)] sm:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="scheme-search"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B5246]"
            >
              Search Schemes
            </label>
            <input
              id="scheme-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by scheme name, crop, or benefit..."
              className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="gov-level-filter"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B5246]"
            >
              Government Level
            </label>
            <select
              id="gov-level-filter"
              value={governmentLevel}
              onChange={(e) =>
                setGovernmentLevel(e.target.value as GovernmentLevel | "All")
              }
              className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
            >
              {GOVERNMENT_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level === "All" ? "All Levels" : level}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="category-filter"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B5246]"
            >
              Category
            </label>
            <select
              id="category-filter"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#14452F]/10 pt-3 text-xs text-[#4A5D52]">
          <span>
            {isLoading ? (
              "Loading schemes..."
            ) : (
              <>
                Showing{" "}
                <strong className="font-semibold text-[#14221B]">
                  {schemes.length}
                </strong>{" "}
                {totalCount > schemes.length ? `of ${totalCount} ` : ""}
                schemes
              </>
            )}
          </span>
          {(query || governmentLevel !== "All" || category !== "All") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setGovernmentLevel("All");
                setCategory("All");
              }}
              className="font-semibold text-[#14452F] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Loading / Error / Empty / Scheme List */}
      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-live="polite">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl border border-[#14452F]/10 bg-white p-6 sm:p-7"
            >
              <div className="flex gap-2">
                <div className="h-5 w-24 rounded-full bg-[#E6EFE9]" />
                <div className="h-5 w-28 rounded-full bg-[#F4F0E6]" />
              </div>
              <div className="mt-4 h-7 w-2/3 rounded-lg bg-[#E6EFE9]/70" />
              <div className="mt-3 h-4 w-full rounded bg-[#F4F0E6]" />
              <div className="mt-2 h-4 w-4/5 rounded bg-[#F4F0E6]" />
            </div>
          ))}
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
        >
          <p className="font-display text-lg font-semibold text-red-900">
            Could not load schemes
          </p>
          <p className="mt-2 text-sm text-red-700">{errorMessage}</p>
          <button
            type="button"
            onClick={() => void fetchSchemes()}
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#14452F] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] transition-colors hover:bg-[#0F3624]"
          >
            Retry
          </button>
        </div>
      ) : schemes.length === 0 ? (
        <div className="rounded-2xl border border-[#14452F]/12 bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#14221B]">
            No matching schemes found
          </p>
          <p className="mt-2 text-sm text-[#4A5D52]">
            Try clearing your search or selecting a different government level
            or category.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {schemes.map((scheme) => {
            const isExpanded = expandedId === scheme.id;

            return (
              <article
                key={scheme.id}
                id={scheme.id}
                className="rounded-2xl border border-[#14452F]/12 bg-white shadow-[0_8px_28px_-14px_rgba(20,69,47,0.08)] transition-colors hover:border-[#14452F]/25"
              >
                <div className="p-6 sm:p-7">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#14452F] px-3 py-0.5 text-xs font-semibold text-[#FAF8F3]">
                          {scheme.governmentLevel}
                        </span>
                        <span className="rounded-full bg-[#E6EFE9] px-3 py-0.5 text-xs font-semibold text-[#14452F]">
                          {scheme.category}
                        </span>
                        {scheme.lastVerifiedDate && (
                          <span className="text-xs text-[#5F7066]">
                            Verified: {scheme.lastVerifiedDate}
                          </span>
                        )}
                      </div>

                      <h2 className="font-display text-xl font-bold text-[#14221B] sm:text-2xl">
                        {scheme.name}
                      </h2>

                      <p className="max-w-3xl text-sm leading-relaxed text-[#4A5D52] sm:text-base">
                        {scheme.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : scheme.id)
                      }
                      aria-expanded={isExpanded}
                      className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#14452F]/25 bg-[#FAF8F3] px-4 py-2 text-sm font-semibold text-[#14452F] transition-colors hover:bg-[#E6EFE9]"
                    >
                      {isExpanded ? "Hide Details" : "View Details"}
                    </button>
                  </div>

                  {/* Key Benefit Summary */}
                  <div className="mt-4 rounded-xl bg-[#F4F0E6]/70 px-4 py-3 text-sm text-[#2A3B32]">
                    <span className="font-semibold text-[#14452F]">
                      Benefits:{" "}
                    </span>
                    {scheme.benefits}
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#14452F]/10 pt-6 md:grid-cols-3">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                          Eligibility Criteria
                        </h3>
                        <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-[#35493E]">
                          {scheme.eligibilityCriteria.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                          Required Details / Documents
                        </h3>
                        <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-[#35493E]">
                          {scheme.requiredDetails.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                          How to Apply
                        </h3>
                        <ol className="mt-2.5 list-decimal space-y-1.5 pl-4 text-sm leading-relaxed text-[#35493E]">
                          {scheme.applicationInstructions.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#14452F]/10 pt-4 text-xs text-[#5F7066] md:col-span-3">
                        <div className="flex flex-wrap items-center gap-4">
                          <span>
                            Scheme ID:{" "}
                            <code className="rounded bg-[#F4F0E6] px-1.5 py-0.5 text-[#14221B]">
                              {scheme.id}
                            </code>
                          </span>
                          {scheme.officialSourceUrl && (
                            <a
                              href={scheme.officialSourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-[#14452F] underline-offset-2 hover:underline"
                            >
                              Official Source Website
                            </a>
                          )}
                        </div>

                        <Link
                          href="/register"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452F] hover:text-[#0F3624]"
                        >
                          Register to get updates for this scheme
                          <ArrowRightIcon className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
