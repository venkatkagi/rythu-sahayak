"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRightIcon, SproutLogoIcon } from "@/components/Icons";

export function AdminLoginForm() {
  const router = useRouter();
  const [accessKey, setAccessKey] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    if (!accessKey.trim()) {
      setErrorMessage("Please enter the admin access key.");
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessKey: accessKey.trim() }),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !payload?.success) {
        setErrorMessage(payload?.message ?? "Authentication failed.");
        return;
      }

      setAccessKey("");
      router.refresh();
    } catch {
      setErrorMessage("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F3] px-4 py-12 text-[#14221B]">
      <div className="w-full max-w-md rounded-3xl border border-[#14452F]/12 bg-white p-7 shadow-[0_18px_45px_-18px_rgba(20,69,47,0.16)] sm:p-9">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14452F] text-[#FAF8F3]">
            <SproutLogoIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-lg font-bold text-[#14452F]">
              Rythu Sahayak
            </p>
            <p className="text-xs font-medium text-[#4A5D52]">
              Scheme Review Administration
            </p>
          </div>
        </div>

        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-[#14221B]">
          Administrator Sign In
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4A5D52]">
          Enter your server-configured admin access key to review AI-discovered
          scheme candidates. Session state is stored in an HTTP-only signed
          cookie.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="admin-access-key"
              className="block text-sm font-semibold text-[#14221B]"
            >
              Admin Access Key
            </label>
            <input
              id="admin-access-key"
              type="password"
              autoComplete="current-password"
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              placeholder="Enter ADMIN_ACCESS_KEY"
              className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14452F] px-5 py-3 text-sm font-semibold text-[#FAF8F3] shadow-sm transition-all duration-200 hover:bg-[#0F3624] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting ? "Verifying..." : "Sign In to Admin"}
            {!isSubmitting && <ArrowRightIcon className="h-4 w-4" />}
          </button>
        </form>

        <div className="mt-6 border-t border-[#14452F]/10 pt-5 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-[#14452F] hover:underline"
          >
            &larr; Return to Rythu Sahayak Home
          </Link>
        </div>
      </div>
    </div>
  );
}
