"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SproutLogoIcon } from "@/components/Icons";
import type { PreliminarySchemeMatch } from "@/lib/matching";

interface FarmerDetail {
  id: string;
  fullName: string;
  mobileNumber: string;
  village: string;
  district: string;
  landholdingType: string;
  landArea: number | null;
  crops: string[];
  createdAt: string;
}

interface FarmerNotificationItem {
  id: string;
  schemeId: string;
  schemeName: string;
  mobileNumber: string;
  messageContent: string;
  notificationStatus: string;
  createdAt: string | null;
  sentAt: string | null;
}

export function AdminFarmerDetailClient({ farmerId }: { farmerId: string }) {
  const router = useRouter();
  const [farmer, setFarmer] = useState<FarmerDetail | null>(null);
  const [matches, setMatches] = useState<PreliminarySchemeMatch[]>([]);
  const [disclaimer, setDisclaimer] = useState<string>("");
  const [notifications, setNotifications] = useState<FarmerNotificationItem[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`/api/admin/farmers/${farmerId}`);
        if (response.status === 401) {
          router.refresh();
          return;
        }

        const payload = (await response.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          farmer?: FarmerDetail;
          preliminaryDisclaimer?: string;
          matches?: PreliminarySchemeMatch[];
          notifications?: FarmerNotificationItem[];
        } | null;

        if (cancelled) return;

        if (!response.ok || !payload?.success || !payload.farmer) {
          setErrorMessage(payload?.message ?? "Farmer not found.");
          return;
        }

        setFarmer(payload.farmer);
        setDisclaimer(payload.preliminaryDisclaimer ?? "");
        setMatches(payload.matches ?? []);
        setNotifications(payload.notifications ?? []);
      } catch {
        if (!cancelled) {
          setErrorMessage("Unable to load farmer profile.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [farmerId, router]);

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#14221B]">
      <header className="sticky top-0 z-30 border-b border-[#14452F]/10 bg-[#FAF8F3]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14452F] text-[#FAF8F3]">
              <SproutLogoIcon className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold text-[#14452F]">
              Rythu Sahayak Admin
            </span>
          </Link>

          <Link
            href="/admin/farmers"
            className="text-sm font-semibold text-[#14452F] hover:underline"
          >
            &larr; Back to Farmers
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {isLoading ? (
          <p className="text-sm text-[#5F7066]">Loading farmer profile...</p>
        ) : errorMessage || !farmer ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-800"
          >
            {errorMessage ?? "Farmer not found."}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Farmer Profile Card */}
            <section className="rounded-2xl border border-[#14452F]/12 bg-white p-6 shadow-xs sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2D6A4F]">
                Farmer Profile
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#14221B] sm:text-3xl">
                {farmer.fullName}
              </h1>

              <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-[#FAF8F3] p-5 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Mobile Number
                  </dt>
                  <dd className="mt-1 font-semibold text-[#14221B]">
                    {farmer.mobileNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Village &amp; District
                  </dt>
                  <dd className="mt-1 font-medium text-[#14221B]">
                    {farmer.village}, {farmer.district}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Registered On
                  </dt>
                  <dd className="mt-1 font-medium text-[#14221B]">
                    {new Date(farmer.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Landholding Type
                  </dt>
                  <dd className="mt-1 font-medium text-[#14221B]">
                    {farmer.landholdingType}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Land Area
                  </dt>
                  <dd className="mt-1 font-medium text-[#14221B]">
                    {farmer.landArea !== null
                      ? `${farmer.landArea} acres`
                      : "Not specified"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Crops Grown
                  </dt>
                  <dd className="mt-1 font-medium text-[#14221B]">
                    {farmer.crops.length > 0
                      ? farmer.crops.join(", ")
                      : "Not specified"}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Preliminary Scheme Matches */}
            <section className="rounded-2xl border border-[#14452F]/12 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <h2 className="font-display text-xl font-bold text-[#14221B]">
                  Potentially Matching Verified Schemes ({matches.length})
                </h2>
                <span className="rounded-full bg-[#E6EFE9] px-3 py-1 text-xs font-semibold text-[#14452F]">
                  Preliminary Only
                </span>
              </div>
              {disclaimer && (
                <p className="mt-2 text-xs text-[#5F7066]">{disclaimer}</p>
              )}

              {matches.length === 0 ? (
                <p className="mt-5 text-sm text-[#5F7066]">
                  No preliminary scheme matches found for this profile.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {matches.map((match) => (
                    <div
                      key={match.schemeId}
                      className="rounded-xl border border-[#14452F]/10 bg-[#FAF8F3] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-[#14221B]">
                          {match.schemeName}
                        </h3>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#14452F]">
                          {match.governmentLevel} &bull; {match.category}
                        </span>
                      </div>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#35493E]">
                        {match.matchReasons.map((reason) => (
                          <li key={reason}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Notification History */}
            <section className="rounded-2xl border border-[#14452F]/12 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="font-display text-xl font-bold text-[#14221B]">
                Demo SMS Notification History ({notifications.length})
              </h2>

              {notifications.length === 0 ? (
                <p className="mt-4 text-sm text-[#5F7066]">
                  No demo SMS notifications recorded for this farmer yet.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#14452F]/10 bg-[#FAF8F3] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-[#14221B]">
                          {item.schemeName}
                        </p>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              item.notificationStatus === "sent_demo"
                                ? "bg-[#E6EFE9] text-[#14452F]"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {item.notificationStatus === "sent_demo"
                              ? "Sent (Demo - Not Delivered)"
                              : "Failed"}
                          </span>
                          <span className="text-xs text-[#5F7066]">
                            {item.sentAt || item.createdAt
                              ? new Date(
                                  item.sentAt ?? item.createdAt ?? ""
                                ).toLocaleString("en-IN", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                })
                              : "—"}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#35493E]">
                        {item.messageContent}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
