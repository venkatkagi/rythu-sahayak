"use client";

import { useEffect, useState } from "react";

interface DemoSchemeItem {
  id: string;
  uuid: string;
  name: string;
  description: string;
  governmentLevel: string;
  category: string;
  benefits: string;
  officialUrl: string;
  sourceClassification: "official" | "third_party" | string;
  sourceUrl: string;
  discoveredAt: string | null;
}

export function DemoDiscoveriesSection() {
  const [demoMode, setDemoMode] = useState(false);
  const [schemes, setSchemes] = useState<DemoSchemeItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/demo/schemes")
      .then((res) => res.json())
      .then((data: { success?: boolean; demoMode?: boolean; schemes?: DemoSchemeItem[] }) => {
        if (cancelled) return;
        if (data.success && data.demoMode) {
          setDemoMode(true);
          setSchemes(data.schemes ?? []);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  if (!demoMode || schemes.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 border-t border-[#14452F]/15 pt-12">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
          DEMO DISCOVERY
        </span>
        <span className="text-xs font-medium text-[#5F7066]">
          Unverified College Demo Results — Not Officially Verified
        </span>
      </div>

      <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#14221B]">
        Demo Discovered Schemes ({schemes.length})
      </h2>
      <p className="mt-1.5 text-sm text-[#4A5D52]">
        These schemes were automatically extracted during demo runs and are kept
        separate from the officially verified government catalogue above.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {schemes.map((scheme) => (
          <article
            key={scheme.uuid}
            className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                DEMO DISCOVERY
              </span>
              <span className="rounded-full bg-[#F4F0E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#14452F]">
                {scheme.sourceClassification === "official"
                  ? "Official Source"
                  : "Third-Party Source"}
              </span>
              <span className="rounded-full bg-[#E6EFE9] px-2.5 py-0.5 text-[11px] font-semibold text-[#14452F]">
                {scheme.category}
              </span>
            </div>

            <h3 className="mt-3 font-display text-lg font-bold text-[#14221B]">
              {scheme.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5D52]">
              {scheme.description}
            </p>
            {scheme.benefits && (
              <p className="mt-3 rounded-lg bg-[#FAF8F3] px-3 py-2 text-xs text-[#2A3B32]">
                <strong className="text-[#14452F]">Benefits: </strong>
                {scheme.benefits}
              </p>
            )}
            {scheme.sourceUrl && (
              <a
                href={scheme.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-xs font-semibold text-[#14452F] hover:underline"
              >
                Source: {scheme.sourceUrl}
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
