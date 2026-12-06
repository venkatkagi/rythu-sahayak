import type { Metadata } from "next";
import { DemoDiscoveriesSection } from "@/components/DemoDiscoveriesSection";
import { Navbar } from "@/components/Navbar";
import { SchemeCatalogueClient } from "@/components/SchemeCatalogueClient";

export const metadata: Metadata = {
  title: "Scheme Catalogue | Rythu Sahayak",
  description:
    "Browse Central and Andhra Pradesh agricultural welfare schemes, eligibility criteria, required details, and application steps.",
};

interface SchemesPageProps {
  searchParams: Promise<{ scheme?: string }>;
}

export default async function SchemesPage({ searchParams }: SchemesPageProps) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F3] text-[#14221B]">
      <Navbar />
      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2D6A4F]">
              Scheme Catalogue
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#14221B] sm:text-4xl">
              Government Welfare Schemes for Farmers
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#4A5D52]">
              Explore Central and Andhra Pradesh schemes with clear eligibility
              criteria, required details, and official application steps.
            </p>
          </div>

          <div className="mt-10">
            <SchemeCatalogueClient initialSelectedSchemeId={params.scheme} />
            <DemoDiscoveriesSection />
          </div>
        </div>
      </main>
    </div>
  );
}
