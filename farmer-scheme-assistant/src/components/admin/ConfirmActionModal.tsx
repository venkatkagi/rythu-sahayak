"use client";

import { useState } from "react";

interface ConfirmActionModalProps {
  isOpen: boolean;
  actionType: "approve" | "reject";
  schemeName: string;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (rejectionReason?: string) => void;
}

export function ConfirmActionModal({
  isOpen,
  actionType,
  schemeName,
  isSubmitting,
  onCancel,
  onConfirm,
}: ConfirmActionModalProps) {
  const [rejectionReason, setRejectionReason] = useState("");

  if (!isOpen) return null;

  const isApprove = actionType === "approve";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14221B]/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#14452F]/15 bg-white p-6 shadow-2xl sm:p-7">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            isApprove
              ? "bg-[#E6EFE9] text-[#14452F]"
              : "bg-red-50 text-red-800"
          }`}
        >
          {isApprove ? "Confirm Publication" : "Confirm Rejection"}
        </span>

        <h2
          id="confirm-modal-title"
          className="mt-3 font-display text-xl font-bold text-[#14221B]"
        >
          {isApprove
            ? "Approve and publish this scheme?"
            : "Reject this scheme candidate?"}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#4A5D52]">
          {isApprove ? (
            <>
              Approving <strong className="text-[#14221B]">{schemeName}</strong>{" "}
              will validate its details, insert it into the verified{" "}
              <code className="rounded bg-[#F4F0E6] px-1.5 py-0.5 text-xs">
                schemes
              </code>{" "}
              catalogue, and make it visible to farmers.
            </>
          ) : (
            <>
              Rejecting <strong className="text-[#14221B]">{schemeName}</strong>{" "}
              will mark it as rejected in{" "}
              <code className="rounded bg-[#F4F0E6] px-1.5 py-0.5 text-xs">
                scheme_updates
              </code>{" "}
              and keep it out of the public catalogue.
            </>
          )}
        </p>

        {!isApprove && (
          <div className="mt-5">
            <label
              htmlFor="rejection-reason"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B5246]"
            >
              Rejection Reason (Optional)
            </label>
            <textarea
              id="rejection-reason"
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              disabled={isSubmitting}
              placeholder="e.g., Duplicate of existing scheme, insufficient official source evidence, or outdated circular..."
              className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
            />
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setRejectionReason("");
              onCancel();
            }}
            className="inline-flex items-center justify-center rounded-xl border border-[#14452F]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#14221B] transition-colors hover:bg-[#FAF8F3] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onConfirm(isApprove ? undefined : rejectionReason)}
            className={`inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              isApprove
                ? "bg-[#14452F] hover:bg-[#0F3624]"
                : "bg-red-700 hover:bg-red-800"
            }`}
          >
            {isSubmitting
              ? isApprove
                ? "Approving..."
                : "Rejecting..."
              : isApprove
                ? "Yes, Approve & Publish"
                : "Yes, Reject Candidate"}
          </button>
        </div>
      </div>
    </div>
  );
}
