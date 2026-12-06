"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowRightIcon, SproutLogoIcon } from "@/components/Icons";

interface AdminFarmerListItem {
  id: string;
  fullName: string;
  mobileNumber: string;
  village: string;
  district: string;
  landholdingType: string;
  landArea: number | null;
  crops: string[];
  createdAt: string;
  matchCount: number;
  notificationCount: number;
}

export function AdminFarmersClient() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("All");
  const [farmers, setFarmers] = useState<AdminFarmerListItem[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchFarmers = useCallback(async () => {
    setErrorMessage(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (district !== "All") params.set("district", district);

      const response = await fetch(`/api/admin/farmers?${params.toString()}`);
      if (response.status === 401) {
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        farmers?: AdminFarmerListItem[];
        districts?: string[];
      } | null;

      if (!response.ok || !payload?.success) {
        setErrorMessage(payload?.message ?? "Failed to load farmers.");
        return;
      }

      setFarmers(payload.farmers ?? []);
      setDistricts(payload.districts ?? []);
    } catch {
      setErrorMessage("Unable to connect to the server.");
    } finally {
      setIsLoading(false);
    }
  }, [query, district, router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchFarmers();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchFarmers]);

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#14221B]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#14452F]/10 bg-[#FAF8F3]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14452F] text-[#FAF8F3]">
                <SproutLogoIcon className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-bold text-[#14452F]">
                Rythu Sahayak Admin
              </span>
            </Link>
          </div>

          <nav className="flex items-center gap-4 text-sm font-semibold">
            <Link
              href="/admin"
              className="text-[#35493E] hover:text-[#14452F]"
            >
              Candidates &amp; Notifications
            </Link>
            <Link
              href="/admin/farmers"
              className="rounded-lg bg-[#E6EFE9] px-3 py-1.5 text-[#14452F]"
            >
              Farmers
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2D6A4F]">
              Farmer Management
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#14221B]">
              Registered Farmers
            </h1>
            <p className="mt-2 text-sm text-[#4A5D52]">
              View registered farmer profiles, preliminary scheme match counts,
              and demo SMS notification counts.
            </p>
          </div>
          <p className="text-sm font-semibold text-[#14452F]">
            Total Shown: {farmers.length}
          </p>
        </div>

        {/* Search & District Filter */}
        <div className="mt-6 rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <label
                htmlFor="farmer-search"
                className="block text-xs font-semibold uppercase tracking-wider text-[#3B5246]"
              >
                Search Farmers
              </label>
              <input
                id="farmer-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, village, or crop..."
                className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="district-filter"
                className="block text-xs font-semibold uppercase tracking-wider text-[#3B5246]"
              >
                District
              </label>
              <select
                id="district-filter"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
              >
                <option value="All">All Districts</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Farmers Table */}
        <div className="mt-6 rounded-2xl border border-[#14452F]/12 bg-white p-6 shadow-xs">
          {isLoading ? (
            <p className="text-sm text-[#5F7066]">Loading farmers...</p>
          ) : errorMessage ? (
            <p role="alert" className="text-sm font-medium text-red-700">
              {errorMessage}
            </p>
          ) : farmers.length === 0 ? (
            <p className="text-sm text-[#5F7066]">
              No registered farmers match your current filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#14452F]/10 text-xs uppercase tracking-wider text-[#5F7066]">
                    <th className="pb-3 pr-4">Farmer</th>
                    <th className="pb-3 pr-4">Location</th>
                    <th className="pb-3 pr-4">Landholding</th>
                    <th className="pb-3 pr-4">Crops</th>
                    <th className="pb-3 pr-4">Matches</th>
                    <th className="pb-3 pr-4">Demo SMS</th>
                    <th className="pb-3 pr-4">Registered</th>
                    <th className="pb-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#14452F]/8">
                  {farmers.map((farmer) => (
                    <tr key={farmer.id} className="hover:bg-[#FAF8F3]/60">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#14221B]">
                          {farmer.fullName}
                        </p>
                        <p className="text-xs text-[#5F7066]">
                          {farmer.mobileNumber}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-[#35493E]">
                        {farmer.village}, {farmer.district}
                      </td>
                      <td className="py-3.5 pr-4 text-[#35493E]">
                        <span className="font-medium">
                          {farmer.landholdingType}
                        </span>
                        {farmer.landArea !== null && (
                          <span className="block text-xs text-[#5F7066]">
                            {farmer.landArea} acres
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#35493E]">
                        {farmer.crops.length > 0
                          ? farmer.crops.join(", ")
                          : "—"}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="rounded-full bg-[#E6EFE9] px-2.5 py-0.5 text-xs font-semibold text-[#14452F]">
                          {farmer.matchCount}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="rounded-full bg-[#F4F0E6] px-2.5 py-0.5 text-xs font-semibold text-[#14221B]">
                          {farmer.notificationCount}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#5F7066]">
                        {new Date(farmer.createdAt).toLocaleDateString("en-IN", {
                          dateStyle: "medium",
                        })}
                      </td>
                      <td className="py-3.5">
                        <Link
                          href={`/admin/farmers/${farmer.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#14452F] hover:underline"
                        >
                          View
                          <ArrowRightIcon className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
