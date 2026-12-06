import Link from "next/link";
import { getFeaturedSchemes } from "@/lib/schemes";
import { getVerifiedFeaturedSchemes } from "@/lib/schemes-db";
import type { Scheme } from "@/types/rythu";
import {
  ArrowRightIcon,
  DropletIrrigationIcon,
  IncomeSupportIcon,
  ShieldCropIcon,
} from "./Icons";

function SchemeCategoryIcon({ category }: { category: Scheme["category"] }) {
  switch (category) {
    case "Income Support":
      return <IncomeSupportIcon className="h-6 w-6" />;
    case "Crop Insurance":
      return <ShieldCropIcon className="h-6 w-6" />;
    default:
      return <DropletIrrigationIcon className="h-6 w-6" />;
  }
}

export async function FeaturedSchemesSection() {
  let featuredSchemes: Scheme[];
  try {
    const dbFeatured = await getVerifiedFeaturedSchemes();
    featuredSchemes =
      dbFeatured.length > 0 ? dbFeatured : getFeaturedSchemes();
  } catch {
    featuredSchemes = getFeaturedSchemes();
  }

  return (
    <section id="featured-schemes" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2D6A4F]">
              Welfare &amp; Subsidies
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#14221B] sm:text-4xl">
              Featured Government Schemes
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4A5D52] sm:text-lg">
              Explore key financial support, crop protection, and irrigation
              programs available for farmers.
            </p>
          </div>

          <Link
            href="/schemes"
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#14452F] transition-colors hover:text-[#0F3624] sm:self-auto"
          >
            Browse all schemes
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {featuredSchemes.map((scheme) => (
            <article
              key={scheme.id}
              className="group flex flex-col justify-between rounded-2xl border border-[#14452F]/12 bg-white p-7 shadow-[0_10px_30px_-14px_rgba(20,69,47,0.1)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#14452F]/30 hover:shadow-[0_16px_38px_-14px_rgba(20,69,47,0.16)]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6EFE9] text-[#14452F]">
                    <SchemeCategoryIcon category={scheme.category} />
                  </div>
                  <span className="rounded-full bg-[#F4F0E6] px-3 py-1 text-xs font-semibold text-[#3B5246]">
                    {scheme.category}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-[#14221B]">
                  {scheme.name}
                </h3>

                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-[#2D6A4F]">
                  {scheme.governmentLevel}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[#4A5D52] sm:text-base">
                  {scheme.description}
                </p>
              </div>

              <div className="mt-7 border-t border-[#14452F]/10 pt-5">
                <Link
                  href={`/schemes?scheme=${scheme.id}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#14452F] transition-colors group-hover:text-[#0F3624]"
                >
                  View Details
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
