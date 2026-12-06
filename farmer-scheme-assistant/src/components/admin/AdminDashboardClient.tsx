"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CloseIcon, MenuIcon, SproutLogoIcon } from "@/components/Icons";
import type {
  AdminCandidate,
  AdminStats,
  RecentActivityItem,
} from "@/lib/admin-candidates";
import { CandidateDetailPanel } from "./CandidateDetailPanel";
import { ConfirmActionModal } from "./ConfirmActionModal";

type ActiveTab =
  | "pending"
  | "rejected"
  | "activity"
  | "notifications"
  | "demo"
  | "demo-discoveries"
  | "demo-sms";

interface DemoDiscoveryItem {
  id: string;
  runId: string;
  schemeName: string;
  description: string | null;
  category: string | null;
  governmentLevel: string | null;
  sourceUrl: string;
  sourceType: string;
  confidence: number | null;
  discoveredAt: string | null;
  benefits: string | null;
  eligibilityCriteria: string[];
  applicationProcess: string[];
  requiredDocuments: string[];
  applicationDeadline: string | null;
}

interface DemoSmsItem {
  id: string;
  runId: string;
  discoveryId: string | null;
  farmerId: string | null;
  farmerName: string;
  mobileNumber: string;
  schemeName: string;
  messageContent: string;
  notificationStatus: string;
  createdAt: string | null;
  registeredFarmer: {
    village: string | null;
    district: string | null;
    landholdingType: string | null;
    landArea: number | null;
    crops: string[];
  } | null;
}

interface DemoDashboardStats {
  totalDiscoveredSchemes: number;
  latestRunSchemes: number;
  officialSources: number;
  thirdPartySources: number;
  potentialMatches: number;
  demoSmsGenerated: number;
}

interface DemoRunItem {
  id: string;
  startedAt: string;
  completedAt: string | null;
  sourcesProcessed: number;
  schemesDiscovered: number;
  matchesCreated: number;
  notificationsCreated: number;
  status: string;
}

interface NotificationStats {
  totalNotifications: number;
  sentDemo: number;
  failed: number;
}

interface AdminNotificationItem {
  id: string;
  farmerName: string;
  schemeName: string;
  mobileNumber: string;
  messageContent: string;
  notificationStatus: string;
  createdAt: string | null;
  sentAt: string | null;
}

export function AdminDashboardClient() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ActiveTab>("pending");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [stats, setStats] = useState<AdminStats>({
    pendingCandidates: 0,
    approvedSchemes: 0,
    rejectedCandidates: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>(
    []
  );
  const [notificationStats, setNotificationStats] = useState<NotificationStats>({
    totalNotifications: 0,
    sentDemo: 0,
    failed: 0,
  });
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>(
    []
  );
  const [demoModeEnabled, setDemoModeEnabled] = useState(false);
  const [demoStats, setDemoStats] = useState<DemoDashboardStats>({
    totalDiscoveredSchemes: 0,
    latestRunSchemes: 0,
    officialSources: 0,
    thirdPartySources: 0,
    potentialMatches: 0,
    demoSmsGenerated: 0,
  });
  const [demoRuns, setDemoRuns] = useState<DemoRunItem[]>([]);
  const [demoDiscoveries, setDemoDiscoveries] = useState<DemoDiscoveryItem[]>(
    []
  );
  const [demoDiscoveryRunIds, setDemoDiscoveryRunIds] = useState<string[]>([]);
  const [latestDiscoveryRunCount, setLatestDiscoveryRunCount] = useState(0);
  const [selectedDiscoveryRun, setSelectedDiscoveryRun] = useState("All");
  const [expandedDiscoveryId, setExpandedDiscoveryId] = useState<string | null>(
    null
  );

  const [demoSmsList, setDemoSmsList] = useState<DemoSmsItem[]>([]);
  const [demoSmsRunIds, setDemoSmsRunIds] = useState<string[]>([]);
  const [uniqueFarmersNotified, setUniqueFarmersNotified] = useState(0);
  const [selectedSmsRun, setSelectedSmsRun] = useState("All");
  const [expandedSmsId, setExpandedSmsId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<AdminCandidate[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    actionType: "approve" | "reject";
  }>({ isOpen: false, actionType: "approve" });
  const [isActionSubmitting, setIsActionSubmitting] = useState(false);

  const loadDashboardData = useCallback(async (tab: ActiveTab) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const statusParam = tab === "rejected" ? "rejected" : "pending";
      const [
        statsRes,
        candidatesRes,
        notificationsRes,
        demoRes,
        demoDiscRes,
        demoSmsRes,
      ] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch(`/api/admin/candidates?status=${statusParam}`),
        fetch("/api/admin/notifications"),
        fetch("/api/demo/dashboard"),
        fetch("/api/admin/demo-discoveries"),
        fetch("/api/admin/demo-notifications"),
      ]);

      if (
        statsRes.status === 401 ||
        candidatesRes.status === 401 ||
        notificationsRes.status === 401
      ) {
        router.refresh();
        return;
      }

      const statsJson = (await statsRes.json().catch(() => null)) as {
        success?: boolean;
        stats?: AdminStats;
        recentActivity?: RecentActivityItem[];
        message?: string;
      } | null;

      const candidatesJson = (await candidatesRes.json().catch(() => null)) as {
        success?: boolean;
        candidates?: AdminCandidate[];
        message?: string;
      } | null;

      if (!statsRes.ok || !statsJson?.success) {
        setErrorMessage(
          statsJson?.message ?? "Failed to load dashboard statistics."
        );
        return;
      }

      if (!candidatesRes.ok || !candidatesJson?.success) {
        setErrorMessage(
          candidatesJson?.message ?? "Failed to load candidate list."
        );
        return;
      }

      const notificationsJson = (await notificationsRes
        .json()
        .catch(() => null)) as {
        success?: boolean;
        stats?: NotificationStats;
        notifications?: AdminNotificationItem[];
      } | null;

      if (notificationsRes.ok && notificationsJson?.success) {
        setNotificationStats(
          notificationsJson.stats ?? {
            totalNotifications: 0,
            sentDemo: 0,
            failed: 0,
          }
        );
        setNotifications(notificationsJson.notifications ?? []);
      }

      const demoJson = (await demoRes.json().catch(() => null)) as {
        success?: boolean;
        demoMode?: boolean;
        stats?: DemoDashboardStats;
        recentRuns?: DemoRunItem[];
      } | null;

      if (demoRes.ok && demoJson?.success) {
        setDemoModeEnabled(Boolean(demoJson.demoMode));
        if (demoJson.stats) setDemoStats(demoJson.stats);
        setDemoRuns(demoJson.recentRuns ?? []);
      }

      const demoDiscJson = (await demoDiscRes.json().catch(() => null)) as {
        success?: boolean;
        latestRunCount?: number;
        runIds?: string[];
        discoveries?: DemoDiscoveryItem[];
      } | null;

      if (demoDiscRes.ok && demoDiscJson?.success) {
        setDemoDiscoveries(demoDiscJson.discoveries ?? []);
        setDemoDiscoveryRunIds(demoDiscJson.runIds ?? []);
        setLatestDiscoveryRunCount(demoDiscJson.latestRunCount ?? 0);
      }

      const demoSmsJson = (await demoSmsRes.json().catch(() => null)) as {
        success?: boolean;
        uniqueFarmersNotified?: number;
        runIds?: string[];
        notifications?: DemoSmsItem[];
      } | null;

      if (demoSmsRes.ok && demoSmsJson?.success) {
        setDemoSmsList(demoSmsJson.notifications ?? []);
        setDemoSmsRunIds(demoSmsJson.runIds ?? []);
        setUniqueFarmersNotified(demoSmsJson.uniqueFarmersNotified ?? 0);
      }

      setStats(
        statsJson.stats ?? {
          pendingCandidates: 0,
          approvedSchemes: 0,
          rejectedCandidates: 0,
        }
      );
      setRecentActivity(statsJson.recentActivity ?? []);

      const list = candidatesJson.candidates ?? [];
      setCandidates(list);
      setSelectedId((prev) =>
        prev && list.some((c) => c.id === prev) ? prev : (list[0]?.id ?? null)
      );
    } catch {
      setErrorMessage("Unable to connect to admin APIs. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDashboardData(activeTab);
    }, 0);
    return () => clearTimeout(timer);
  }, [activeTab, loadDashboardData]);

  const selectedCandidate =
    candidates.find((item) => item.id === selectedId) ?? null;

  async function handleConfirmAction(rejectionReason?: string) {
    if (!selectedCandidate || isActionSubmitting) return;

    setIsActionSubmitting(true);
    setFeedbackBanner(null);

    const isApprove = modalState.actionType === "approve";
    const endpoint = isApprove
      ? `/api/admin/candidates/${selectedCandidate.id}/approve`
      : `/api/admin/candidates/${selectedCandidate.id}/reject`;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: isApprove
          ? undefined
          : JSON.stringify({ rejectionReason: rejectionReason ?? "" }),
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !payload?.success) {
        setFeedbackBanner({
          type: "error",
          text:
            payload?.message ??
            `Unable to ${isApprove ? "approve" : "reject"} candidate.`,
        });
        setModalState((prev) => ({ ...prev, isOpen: false }));
        return;
      }

      setFeedbackBanner({
        type: "success",
        text:
          payload.message ??
          (isApprove
            ? "Candidate approved and published."
            : "Candidate rejected."),
      });
      setModalState((prev) => ({ ...prev, isOpen: false }));
      await loadDashboardData(activeTab);
    } catch {
      setFeedbackBanner({
        type: "error",
        text: "Network error while processing your action. Please try again.",
      });
      setModalState((prev) => ({ ...prev, isOpen: false }));
    } finally {
      setIsActionSubmitting(false);
    }
  }

  async function handleSignOut() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.refresh();
  }

  const navItems: Array<{ id: ActiveTab; label: string; count?: number }> = [
    {
      id: "pending",
      label: "Pending Candidates",
      count: stats.pendingCandidates,
    },
    {
      id: "rejected",
      label: "Rejected Candidates",
      count: stats.rejectedCandidates,
    },
    {
      id: "demo-discoveries",
      label: "Demo Discoveries",
      count: demoDiscoveries.length,
    },
    {
      id: "demo-sms",
      label: "Demo SMS",
      count: demoSmsList.length,
    },
    {
      id: "notifications",
      label: "Demo SMS Notifications",
      count: notificationStats.totalNotifications,
    },
    {
      id: "demo",
      label: "College Demo Runs",
      count: demoStats.totalDiscoveredSchemes,
    },
    { id: "activity", label: "Recent Discovery Activity" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#14221B] lg:flex">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#14452F]/10 bg-[#FAF8F3]/95 px-4 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14452F] text-[#FAF8F3]">
            <SproutLogoIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-base font-bold text-[#14452F]">
              Rythu Sahayak
            </p>
            <p className="text-[11px] font-medium text-[#4A5D52]">
              Admin Review
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          aria-label="Toggle admin navigation"
          className="rounded-lg p-2 text-[#14452F] hover:bg-[#E6EFE9]"
        >
          {mobileNavOpen ? (
            <CloseIcon className="h-6 w-6" />
          ) : (
            <MenuIcon className="h-6 w-6" />
          )}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? "block" : "hidden"
        } border-b border-[#14452F]/10 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:justify-between lg:border-b-0 lg:border-r`}
      >
        <div className="p-5 sm:p-6">
          <div className="hidden items-center gap-3 lg:flex">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14452F] text-[#FAF8F3]">
              <SproutLogoIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg font-bold text-[#14452F]">
                Rythu Sahayak
              </p>
              <p className="text-xs font-medium text-[#4A5D52]">
                Admin Review Console
              </p>
            </div>
          </div>

          <nav aria-label="Admin sections" className="mt-2 space-y-1.5 lg:mt-8">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#14452F] text-[#FAF8F3]"
                      : "text-[#35493E] hover:bg-[#E6EFE9]/70 hover:text-[#14452F]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-[#F4F0E6] text-[#14452F]"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-[#14452F]/10 pt-5">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
              Management
            </p>
            <div className="mt-2 space-y-1">
              <Link
                href="/admin/farmers"
                className="block rounded-xl px-3.5 py-2 text-sm font-semibold text-[#14452F] hover:bg-[#E6EFE9]/70"
              >
                Farmers
              </Link>
              <Link
                href="/"
                className="block rounded-xl px-3.5 py-2 text-sm font-medium text-[#35493E] hover:bg-[#FAF8F3] hover:text-[#14452F]"
              >
                Home Page
              </Link>
              <Link
                href="/schemes"
                className="block rounded-xl px-3.5 py-2 text-sm font-medium text-[#35493E] hover:bg-[#FAF8F3] hover:text-[#14452F]"
              >
                Public Schemes Catalogue
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-[#14452F]/10 p-5">
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-4 py-2.5 text-sm font-semibold text-[#14452F] transition-colors hover:bg-[#E6EFE9]"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2D6A4F]">
                Human-in-the-Loop Review
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#14221B] sm:text-3xl">
                AI Scheme Candidate Dashboard
              </h1>
            </div>

            <button
              type="button"
              onClick={() => void loadDashboardData(activeTab)}
              className="inline-flex items-center justify-center self-start rounded-xl border border-[#14452F]/20 bg-white px-4 py-2 text-sm font-semibold text-[#14452F] shadow-xs transition-colors hover:bg-[#E6EFE9]/60 sm:self-auto"
            >
              Refresh Data
            </button>
          </div>

          {/* Summary Stat Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                Total Pending Candidates
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-[#14452F]">
                {stats.pendingCandidates}
              </p>
            </div>
            <div className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                Total Approved Schemes
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-[#14221B]">
                {stats.approvedSchemes}
              </p>
            </div>
            <div className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                Total Rejected Candidates
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-[#4A5D52]">
                {stats.rejectedCandidates}
              </p>
            </div>
          </div>

          {/* Feedback Banner */}
          {feedbackBanner && (
            <div
              role="status"
              className={`rounded-2xl border px-5 py-4 text-sm font-medium ${
                feedbackBanner.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-red-200 bg-red-50 text-red-900"
              }`}
            >
              {feedbackBanner.text}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-900"
            >
              {errorMessage}
            </div>
          )}

          {/* Main Tab Views */}
          {activeTab === "demo-discoveries" ? (
            <section className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Total Demo Discoveries
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#14452F]">
                    {demoDiscoveries.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Latest Run Discoveries
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#14221B]">
                    {latestDiscoveryRunCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Generated Messages
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#14452F]">
                    {demoSmsList.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Farmers Notified
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#14221B]">
                    {uniqueFarmersNotified}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#14221B]">
                    n8n Demo Discoveries
                  </h2>
                  <p className="text-xs text-[#4A5D52]">
                    Records from <code className="text-xs">demo_discoveries</code>{" "}
                    (kept separate from verified schemes).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="demo-discovery-run-filter"
                    className="text-xs font-semibold text-[#3B5246]"
                  >
                    Filter by Run ID:
                  </label>
                  <select
                    id="demo-discovery-run-filter"
                    value={selectedDiscoveryRun}
                    onChange={(e) => setSelectedDiscoveryRun(e.target.value)}
                    className="rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3 py-1.5 text-xs font-medium text-[#14221B]"
                  >
                    <option value="All">All Runs ({demoDiscoveries.length})</option>
                    {demoDiscoveryRunIds.map((rid, idx) => (
                      <option key={rid} value={rid}>
                        {idx === 0 ? `Latest (${rid.slice(0, 8)}...)` : `${rid.slice(0, 12)}...`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {demoDiscoveries.length === 0 ? (
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-10 text-center text-sm text-[#5F7066]">
                  No records found in <code>demo_discoveries</code> yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {demoDiscoveries
                    .filter(
                      (d) =>
                        selectedDiscoveryRun === "All" ||
                        d.runId === selectedDiscoveryRun
                    )
                    .map((item) => {
                      const isExpanded = expandedDiscoveryId === item.id;
                      return (
                        <article
                          key={item.id}
                          className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs"
                        >
                          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                                  DEMO - UNVERIFIED
                                </span>
                                <span className="rounded-full bg-[#E6EFE9] px-2.5 py-0.5 text-[11px] font-semibold text-[#14452F]">
                                  {item.governmentLevel ?? "Unspecified"}
                                </span>
                                <span className="rounded-full bg-[#F4F0E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#35493E]">
                                  {item.category ?? "General"}
                                </span>
                                <span className="text-xs text-[#5F7066]">
                                  Source: {item.sourceType}
                                </span>
                                {item.confidence !== null && (
                                  <span className="text-xs font-semibold text-[#2D6A4F]">
                                    Confidence: {item.confidence}%
                                  </span>
                                )}
                              </div>
                              <h3 className="font-display text-lg font-bold text-[#14221B]">
                                {item.schemeName}
                              </h3>
                              <p className="text-sm text-[#4A5D52]">
                                {item.description ?? "No description provided."}
                              </p>
                              <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#5F7066]">
                                <a
                                  href={item.sourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold text-[#14452F] hover:underline"
                                >
                                  {item.sourceUrl}
                                </a>
                                <span>Run: {item.runId.slice(0, 12)}</span>
                                {item.discoveredAt && (
                                  <span>
                                    Discovered:{" "}
                                    {new Date(item.discoveredAt).toLocaleString(
                                      "en-IN",
                                      { dateStyle: "medium", timeStyle: "short" }
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedDiscoveryId(
                                  isExpanded ? null : item.id
                                )
                              }
                              className="shrink-0 rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2 text-xs font-semibold text-[#14452F] hover:bg-[#E6EFE9]"
                            >
                              {isExpanded ? "Hide Details" : "View Details"}
                            </button>
                          </div>

                          {isExpanded && (
                            <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[#14452F]/10 pt-5 md:grid-cols-2">
                              <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                                  Benefits
                                </h4>
                                <p className="mt-1 text-sm text-[#35493E]">
                                  {item.benefits ?? "Not specified"}
                                </p>
                                <h4 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                                  Application Deadline
                                </h4>
                                <p className="mt-1 text-sm text-[#35493E]">
                                  {item.applicationDeadline ?? "Not specified"}
                                </p>
                              </div>
                              <div className="space-y-3">
                                <div>
                                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                                    Eligibility Criteria
                                  </h4>
                                  {item.eligibilityCriteria.length > 0 ? (
                                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[#35493E]">
                                      {item.eligibilityCriteria.map((c) => (
                                        <li key={c}>{c}</li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p className="mt-1 text-xs text-[#5F7066]">
                                      Not specified
                                    </p>
                                  )}
                                </div>
                                <div>
                                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                                    Required Documents
                                  </h4>
                                  {item.requiredDocuments.length > 0 ? (
                                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[#35493E]">
                                      {item.requiredDocuments.map((d) => (
                                        <li key={d}>{d}</li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p className="mt-1 text-xs text-[#5F7066]">
                                      Not specified
                                    </p>
                                  )}
                                </div>
                                <div>
                                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                                    Application Process
                                  </h4>
                                  {item.applicationProcess.length > 0 ? (
                                    <ol className="mt-1 list-decimal space-y-1 pl-4 text-xs text-[#35493E]">
                                      {item.applicationProcess.map((s) => (
                                        <li key={s}>{s}</li>
                                      ))}
                                    </ol>
                                  ) : (
                                    <p className="mt-1 text-xs text-[#5F7066]">
                                      Not specified
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                </div>
              )}
            </section>
          ) : activeTab === "demo-sms" ? (
            <section className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Total Generated Demo Messages
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[#14452F]">
                    {demoSmsList.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Unique Farmers Notified
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[#14221B]">
                    {uniqueFarmersNotified}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#14221B]">
                    n8n Demo SMS Log
                  </h2>
                  <p className="text-xs text-[#4A5D52]">
                    Records from <code className="text-xs">demo_notifications</code>{" "}
                    (simulated only, never delivered).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="demo-sms-run-filter"
                    className="text-xs font-semibold text-[#3B5246]"
                  >
                    Group by Run ID:
                  </label>
                  <select
                    id="demo-sms-run-filter"
                    value={selectedSmsRun}
                    onChange={(e) => setSelectedSmsRun(e.target.value)}
                    className="rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3 py-1.5 text-xs font-medium text-[#14221B]"
                  >
                    <option value="All">All Runs ({demoSmsList.length})</option>
                    {demoSmsRunIds.map((rid, idx) => (
                      <option key={rid} value={rid}>
                        {idx === 0 ? `Latest (${rid.slice(0, 8)}...)` : `${rid.slice(0, 12)}...`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {demoSmsList.length === 0 ? (
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-10 text-center text-sm text-[#5F7066]">
                  No records found in <code>demo_notifications</code> yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {demoSmsList
                    .filter(
                      (n) =>
                        selectedSmsRun === "All" || n.runId === selectedSmsRun
                    )
                    .map((item) => {
                      const isExpanded = expandedSmsId === item.id;
                      return (
                        <article
                          key={item.id}
                          className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                                  DEMO - NOT DELIVERED
                                </span>
                                <span className="rounded-full bg-[#E6EFE9] px-2.5 py-0.5 text-[11px] font-semibold text-[#14452F]">
                                  {item.notificationStatus}
                                </span>
                                <span className="text-xs text-[#5F7066]">
                                  Run: {item.runId.slice(0, 12)}
                                </span>
                              </div>
                              <p className="mt-2 font-display text-base font-bold text-[#14221B]">
                                {item.farmerName} ({item.mobileNumber}) &rarr;{" "}
                                <span className="text-[#14452F]">
                                  {item.schemeName}
                                </span>
                              </p>
                              {item.registeredFarmer && (
                                <p className="mt-0.5 text-xs text-[#4A5D52]">
                                  Registered: {item.registeredFarmer.village},{" "}
                                  {item.registeredFarmer.district} &bull;{" "}
                                  {item.registeredFarmer.landholdingType}
                                  {item.registeredFarmer.landArea !== null
                                    ? ` (${item.registeredFarmer.landArea} acres)`
                                    : ""}
                                  {item.registeredFarmer.crops.length > 0
                                    ? ` • Crops: ${item.registeredFarmer.crops.join(", ")}`
                                    : ""}
                                </p>
                              )}
                            </div>

                            <div className="text-right text-xs text-[#5F7066]">
                              {item.createdAt
                                ? new Date(item.createdAt).toLocaleString(
                                    "en-IN",
                                    { dateStyle: "medium", timeStyle: "short" }
                                  )
                                : "—"}
                            </div>
                          </div>

                          <p className="mt-3 text-xs leading-relaxed text-[#35493E]">
                            {isExpanded
                              ? item.messageContent
                              : `${item.messageContent.slice(0, 140)}${
                                  item.messageContent.length > 140 ? "..." : ""
                                }`}
                          </p>
                          {item.messageContent.length > 140 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSmsId(isExpanded ? null : item.id)
                              }
                              className="mt-1.5 text-xs font-semibold text-[#14452F] hover:underline"
                            >
                              {isExpanded ? "Show less" : "Show full message"}
                            </button>
                          )}
                        </article>
                      );
                    })}
                </div>
              )}
            </section>
          ) : activeTab === "demo" ? (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm">
                <span className="font-semibold text-amber-950">
                  DEMO_MODE: {demoModeEnabled ? "ENABLED" : "DISABLED"}
                </span>
                <span className="text-xs text-amber-900">
                  Demo discoveries are kept separate from officially verified
                  government schemes.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Demo Schemes
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#14452F]">
                    {demoStats.totalDiscoveredSchemes}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Latest Run
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#14221B]">
                    {demoStats.latestRunSchemes}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Official
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#14452F]">
                    {demoStats.officialSources}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Third-Party
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-amber-800">
                    {demoStats.thirdPartySources}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Matches
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#14221B]">
                    {demoStats.potentialMatches}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F7066]">
                    Demo SMS
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#14452F]">
                    {demoStats.demoSmsGenerated}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#14452F]/12 bg-white p-6 shadow-xs">
                <h2 className="font-display text-xl font-bold text-[#14221B]">
                  Recent Demo Discovery Runs
                </h2>
                {demoRuns.length === 0 ? (
                  <p className="mt-4 text-sm text-[#5F7066]">
                    No demo discovery runs recorded yet.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#14452F]/10 text-xs uppercase tracking-wider text-[#5F7066]">
                          <th className="pb-3 pr-4">Started</th>
                          <th className="pb-3 pr-4">Sources</th>
                          <th className="pb-3 pr-4">Schemes</th>
                          <th className="pb-3 pr-4">Matches</th>
                          <th className="pb-3 pr-4">Demo SMS</th>
                          <th className="pb-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#14452F]/8">
                        {demoRuns.map((run) => (
                          <tr key={run.id}>
                            <td className="py-3 pr-4 text-xs text-[#35493E]">
                              {new Date(run.startedAt).toLocaleString("en-IN", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                            </td>
                            <td className="py-3 pr-4">{run.sourcesProcessed}</td>
                            <td className="py-3 pr-4 font-semibold text-[#14452F]">
                              {run.schemesDiscovered}
                            </td>
                            <td className="py-3 pr-4">{run.matchesCreated}</td>
                            <td className="py-3 pr-4">{run.notificationsCreated}</td>
                            <td className="py-3">
                              <span className="rounded-full bg-[#E6EFE9] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#14452F]">
                                {run.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          ) : activeTab === "notifications" ? (
            <section className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Total Notifications
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[#14221B]">
                    {notificationStats.totalNotifications}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Simulated (Sent Demo)
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[#14452F]">
                    {notificationStats.sentDemo}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#14452F]/12 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                    Failed Messages
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-red-700">
                    {notificationStats.failed}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#14452F]/12 bg-white p-6 shadow-xs">
                <h2 className="font-display text-xl font-bold text-[#14221B]">
                  Recent Automated Demo SMS Notifications
                </h2>
                <p className="mt-1 text-sm text-[#4A5D52]">
                  Automatically generated when verified schemes are published.
                  Messages are simulated and stored in PostgreSQL (not
                  delivered to a real SMS gateway).
                </p>

                {notifications.length === 0 ? (
                  <p className="mt-6 text-sm text-[#5F7066]">
                    No demo SMS notifications recorded yet.
                  </p>
                ) : (
                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#14452F]/10 text-xs uppercase tracking-wider text-[#5F7066]">
                          <th className="pb-3 pr-4">Farmer</th>
                          <th className="pb-3 pr-4">Scheme</th>
                          <th className="pb-3 pr-4">Message Preview</th>
                          <th className="pb-3 pr-4">Status</th>
                          <th className="pb-3">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#14452F]/8">
                        {notifications.map((item) => (
                          <tr key={item.id}>
                            <td className="py-3 pr-4 align-top">
                              <p className="font-semibold text-[#14221B]">
                                {item.farmerName}
                              </p>
                              <p className="text-xs text-[#5F7066]">
                                {item.mobileNumber}
                              </p>
                            </td>
                            <td className="py-3 pr-4 align-top font-medium text-[#14221B]">
                              {item.schemeName}
                            </td>
                            <td className="max-w-md py-3 pr-4 align-top text-xs leading-relaxed text-[#35493E]">
                              {item.messageContent}
                            </td>
                            <td className="py-3 pr-4 align-top">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  item.notificationStatus === "sent_demo"
                                    ? "bg-[#E6EFE9] text-[#14452F]"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {item.notificationStatus === "sent_demo"
                                  ? "Sent (Demo - Not Delivered)"
                                  : "Failed"}
                              </span>
                            </td>
                            <td className="py-3 align-top text-xs text-[#5F7066]">
                              {item.sentAt || item.createdAt
                                ? new Date(
                                    item.sentAt ?? item.createdAt ?? ""
                                  ).toLocaleString("en-IN", {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  })
                                : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          ) : activeTab === "activity" ? (
            <section className="rounded-2xl border border-[#14452F]/12 bg-white p-6 shadow-xs">
              <h2 className="font-display text-xl font-bold text-[#14221B]">
                Recent Scheme Discovery Activity
              </h2>
              <p className="mt-1 text-sm text-[#4A5D52]">
                Latest records from <code className="text-xs">scheme_updates</code>{" "}
                including source snapshots and AI candidates.
              </p>

              {recentActivity.length === 0 ? (
                <p className="mt-6 text-sm text-[#5F7066]">
                  No discovery activity recorded yet.
                </p>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#14452F]/10 text-xs uppercase tracking-wider text-[#5F7066]">
                        <th className="pb-3 pr-4">Scheme / Source</th>
                        <th className="pb-3 pr-4">Type</th>
                        <th className="pb-3 pr-4">Status</th>
                        <th className="pb-3">Discovered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#14452F]/8">
                      {recentActivity.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-[#14221B]">
                              {item.schemeName}
                            </p>
                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-[#2D6A4F] hover:underline"
                            >
                              {item.sourceUrl}
                            </a>
                          </td>
                          <td className="py-3 pr-4 text-xs font-medium text-[#35493E]">
                            {item.updateType}
                          </td>
                          <td className="py-3 pr-4">
                            <span className="rounded-full bg-[#F4F0E6] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#14452F]">
                              {item.approvalStatus}
                            </span>
                          </td>
                          <td className="py-3 text-xs text-[#5F7066]">
                            {item.discoveredAt
                              ? new Date(item.discoveredAt).toLocaleString(
                                  "en-IN",
                                  { dateStyle: "medium", timeStyle: "short" }
                                )
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : isLoading ? (
            <div className="animate-pulse rounded-2xl border border-[#14452F]/10 bg-white p-8">
              <div className="h-6 w-48 rounded bg-[#E6EFE9]" />
              <div className="mt-4 h-4 w-full rounded bg-[#F4F0E6]" />
              <div className="mt-2 h-4 w-3/4 rounded bg-[#F4F0E6]" />
            </div>
          ) : candidates.length === 0 ? (
            <div className="rounded-2xl border border-[#14452F]/12 bg-white p-10 text-center shadow-xs">
              <p className="font-display text-xl font-bold text-[#14221B]">
                {activeTab === "pending"
                  ? "No pending AI scheme candidates"
                  : "No rejected AI scheme candidates"}
              </p>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#4A5D52]">
                {activeTab === "pending"
                  ? "When your n8n + Gemini workflow discovers new government scheme candidates (update_type = 'ai_candidate', approval_status = 'pending'), they will appear here for human review before publication."
                  : "Candidates that are rejected during review will be archived here with their optional rejection reason."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* Candidates List */}
              <div className="space-y-3 xl:col-span-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                  {activeTab === "pending"
                    ? `Pending Review (${candidates.length})`
                    : `Rejected (${candidates.length})`}
                </h2>
                <div className="space-y-2.5">
                  {candidates.map((candidate) => {
                    const isSelected = candidate.id === selectedCandidate?.id;
                    return (
                      <button
                        key={candidate.id}
                        type="button"
                        onClick={() => setSelectedId(candidate.id)}
                        className={`w-full rounded-2xl border p-4 text-left transition-all ${
                          isSelected
                            ? "border-[#14452F] bg-[#E6EFE9]/70 shadow-xs"
                            : "border-[#14452F]/12 bg-white hover:border-[#14452F]/30"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#FAF8F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#14452F]">
                            {candidate.governmentLevel ?? "Unspecified"}
                          </span>
                          {candidate.confidenceScore !== null && (
                            <span className="text-xs font-semibold text-[#2D6A4F]">
                              {candidate.confidenceScore}% conf.
                            </span>
                          )}
                        </div>
                        <p className="mt-2 font-display text-base font-bold text-[#14221B]">
                          {candidate.schemeName}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-[#4A5D52]">
                          {candidate.description ?? candidate.officialSourceUrl}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Candidate Detail View */}
              <div className="xl:col-span-8">
                {selectedCandidate && (
                  <CandidateDetailPanel
                    candidate={selectedCandidate}
                    isActionPending={isActionSubmitting}
                    onRequestApprove={() =>
                      setModalState({ isOpen: true, actionType: "approve" })
                    }
                    onRequestReject={() =>
                      setModalState({ isOpen: true, actionType: "reject" })
                    }
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {selectedCandidate && (
        <ConfirmActionModal
          isOpen={modalState.isOpen}
          actionType={modalState.actionType}
          schemeName={selectedCandidate.schemeName}
          isSubmitting={isActionSubmitting}
          onCancel={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
          onConfirm={(reason) => void handleConfirmAction(reason)}
        />
      )}
    </div>
  );
}
