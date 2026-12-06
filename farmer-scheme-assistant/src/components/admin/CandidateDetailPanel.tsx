"use client";

import type { AdminCandidate } from "@/lib/admin-candidates";

interface CandidateDetailPanelProps {
  candidate: AdminCandidate;
  isActionPending: boolean;
  onRequestApprove: () => void;
  onRequestReject: () => void;
}

function formatDate(iso: string | null): string {
  if (!iso) return "Not provided";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function CandidateDetailPanel({
  candidate,
  isActionPending,
  onRequestApprove,
  onRequestReject,
}: CandidateDetailPanelProps) {
  const isPending = candidate.approvalStatus === "pending";

  return (
    <div className="rounded-2xl border border-[#14452F]/12 bg-white p-6 shadow-[0_10px_30px_-14px_rgba(20,69,47,0.1)] sm:p-8">
      {/* Header & Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#14452F]/10 pb-6 sm:flex-row sm:items-start">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#14452F] px-3 py-0.5 text-xs font-semibold text-[#FAF8F3]">
              {candidate.governmentLevel ?? "Level unspecified"}
            </span>
            <span className="rounded-full bg-[#E6EFE9] px-3 py-0.5 text-xs font-semibold text-[#14452F]">
              {candidate.category ?? "Category unspecified"}
            </span>
            <span className="rounded-full bg-[#F4F0E6] px-3 py-0.5 text-xs font-semibold text-[#14452F]">
              {candidate.changeType.replace(/_/g, " ")}
            </span>
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                candidate.approvalStatus === "pending"
                  ? "bg-amber-100 text-amber-900"
                  : candidate.approvalStatus === "approved"
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-red-100 text-red-900"
              }`}
            >
              {candidate.approvalStatus}
            </span>
          </div>

          <h2 className="font-display text-2xl font-bold tracking-tight text-[#14221B]">
            {candidate.schemeName}
          </h2>

          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#5F7066]">
            <span>Discovered: {formatDate(candidate.discoveredAt)}</span>
            <span>
              Gemini Confidence:{" "}
              <strong className="text-[#14221B]">
                {candidate.confidenceScore !== null
                  ? `${candidate.confidenceScore}%`
                  : "Not provided"}
              </strong>
            </span>
            <span>
              Deadline:{" "}
              <strong className="text-[#14221B]">
                {candidate.applicationDeadline ?? "Not specified"}
              </strong>
            </span>
          </div>
        </div>

        {isPending && (
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isActionPending}
              onClick={onRequestReject}
              className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Reject
            </button>
            <button
              type="button"
              disabled={isActionPending}
              onClick={onRequestApprove}
              className="inline-flex items-center justify-center rounded-xl bg-[#14452F] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] shadow-sm transition-colors hover:bg-[#0F3624] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Approve &amp; Publish
            </button>
          </div>
        )}
      </div>

      {/* Description & Benefits */}
      <div className="mt-6 space-y-5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
            Description
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#35493E]">
            {candidate.description ?? "No description extracted."}
          </p>
        </div>

        <div className="rounded-xl bg-[#F4F0E6]/80 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
            Benefits
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#14221B]">
            {candidate.benefits ?? "No benefits summary extracted."}
          </p>
        </div>

        {(candidate.previousValue || candidate.newValue) && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#14452F]/12 bg-[#FAF8F3] p-4 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
                Previous Value
              </h3>
              <p className="mt-1 text-sm text-[#35493E]">
                {candidate.previousValue ?? "Not applicable / None"}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                New Value
              </h3>
              <p className="mt-1 text-sm font-medium text-[#14221B]">
                {candidate.newValue ?? "Not provided"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Structured Eligibility & Crops */}
      <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#14452F]/10 pt-6 sm:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
            Eligible Landholding Types
          </h3>
          {candidate.eligibleLandholdingTypes.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {candidate.eligibleLandholdingTypes.map((type) => (
                <span
                  key={type}
                  className="rounded-lg bg-[#E6EFE9] px-2.5 py-1 text-xs font-semibold text-[#14452F]"
                >
                  {type}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-sm text-[#5F7066]">Not specified</p>
          )}
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
            Eligible Crops
          </h3>
          {candidate.eligibleCrops.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {candidate.eligibleCrops.map((crop) => (
                <span
                  key={crop}
                  className="rounded-lg bg-[#F4F0E6] px-2.5 py-1 text-xs font-semibold text-[#2A3B32]"
                >
                  {crop}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-sm text-[#5F7066]">
              All / Not crop-restricted
            </p>
          )}
        </div>
      </div>

      {/* Lists: Eligibility Criteria, Required Documents, Application Process */}
      <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#14452F]/10 pt-6 lg:grid-cols-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
            Eligibility Criteria
          </h3>
          {candidate.eligibilityCriteria.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-[#35493E]">
              {candidate.eligibilityCriteria.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-[#5F7066]">Not provided</p>
          )}
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
            Required Documents
          </h3>
          {candidate.requiredDocuments.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-[#35493E]">
              {candidate.requiredDocuments.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-[#5F7066]">Not provided</p>
          )}
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
            Application Process
          </h3>
          {candidate.applicationProcess.length > 0 ? (
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm leading-relaxed text-[#35493E]">
              {candidate.applicationProcess.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-[#5F7066]">Not provided</p>
          )}
        </div>
      </div>

      {/* Source URL & Evidence Excerpt */}
      <div className="mt-6 space-y-4 border-t border-[#14452F]/10 pt-6">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
            Official Source URL
          </h3>
          <a
            href={candidate.officialSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block break-all text-sm font-semibold text-[#14452F] underline-offset-2 hover:underline"
          >
            {candidate.officialSourceUrl}
          </a>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
            Evidence Excerpt
          </h3>
          <blockquote className="mt-1.5 rounded-xl border-l-4 border-[#14452F]/40 bg-[#FAF8F3] p-4 text-xs leading-relaxed text-[#35493E] sm:text-sm">
            {candidate.evidenceExcerpt ?? "No source evidence excerpt recorded."}
          </blockquote>
        </div>

        {candidate.rejectionReason && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-red-800">
              Rejection Reason
            </h3>
            <p className="mt-1 text-sm text-red-900">
              {candidate.rejectionReason}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
