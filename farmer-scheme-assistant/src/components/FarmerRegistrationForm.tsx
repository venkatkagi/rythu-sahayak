"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { FarmerProfile, LandholdingType } from "@/types/rythu";
import { ArrowRightIcon, CheckCircleIcon } from "./Icons";

const LANDHOLDING_OPTIONS: LandholdingType[] = [
  "Owner",
  "Tenant",
  "Landless cultivator",
];

const INITIAL_FORM_STATE: FarmerProfile = {
  fullName: "",
  mobileNumber: "",
  village: "",
  district: "",
  landholdingType: "Owner",
  approximateLandArea: "",
  cropsGrown: "",
};

export function FarmerRegistrationForm() {
  const [formData, setFormData] = useState<FarmerProfile>(INITIAL_FORM_STATE);
  const [submittedProfile, setSubmittedProfile] =
    useState<FarmerProfile | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = formData.fullName.trim();
    const cleanedPhone = formData.mobileNumber.replace(/\D/g, "");

    if (!trimmedName) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (cleanedPhone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!formData.village.trim() || !formData.district.trim()) {
      setErrorMessage("Please enter both your village and district.");
      return;
    }

    if (!formData.cropsGrown.trim()) {
      setErrorMessage("Please enter the crops you grow.");
      return;
    }

    setErrorMessage(null);
    setSubmittedProfile({
      ...formData,
      fullName: trimmedName,
      mobileNumber: cleanedPhone,
      village: formData.village.trim(),
      district: formData.district.trim(),
      approximateLandArea: formData.approximateLandArea.trim() || "Not specified",
      cropsGrown: formData.cropsGrown.trim(),
    });
  }

  function handleReset() {
    setFormData(INITIAL_FORM_STATE);
    setSubmittedProfile(null);
    setErrorMessage(null);
  }

  if (submittedProfile) {
    return (
      <div className="rounded-3xl border border-[#14452F]/15 bg-white p-7 shadow-[0_14px_40px_-16px_rgba(20,69,47,0.14)] sm:p-10">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E6EFE9] text-[#14452F]">
            <CheckCircleIcon className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
              Prototype Registration Saved
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#14221B]">
              Thank you, {submittedProfile.fullName}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5D52]">
              Your details have been recorded locally for this prototype. In the
              full platform, scheme updates and reminders will be sent via voice
              calls and SMS to{" "}
              <strong className="font-semibold text-[#14221B]">
                {submittedProfile.mobileNumber}
              </strong>
              .
            </p>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-1 gap-4 rounded-2xl bg-[#FAF8F3] p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
              Village &amp; District
            </dt>
            <dd className="mt-1 font-medium text-[#14221B]">
              {submittedProfile.village}, {submittedProfile.district}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
              Landholding Type
            </dt>
            <dd className="mt-1 font-medium text-[#14221B]">
              {submittedProfile.landholdingType}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
              Approximate Land Area
            </dt>
            <dd className="mt-1 font-medium text-[#14221B]">
              {submittedProfile.approximateLandArea}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5F7066]">
              Crops Grown
            </dt>
            <dd className="mt-1 font-medium text-[#14221B]">
              {submittedProfile.cropsGrown}
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            href="/schemes"
            className="inline-flex items-center gap-2 rounded-xl bg-[#14452F] px-5 py-3 text-sm font-semibold text-[#FAF8F3] transition-colors hover:bg-[#0F3624]"
          >
            Browse Eligible Schemes
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center rounded-xl border border-[#14452F]/25 bg-white px-5 py-3 text-sm font-semibold text-[#14452F] transition-colors hover:bg-[#E6EFE9]/60"
          >
            Register Another Farmer
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-[#14452F]/12 bg-white p-6 shadow-[0_14px_40px_-16px_rgba(20,69,47,0.12)] sm:p-9"
    >
      {errorMessage && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {errorMessage}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="fullName"
            className="block text-sm font-semibold text-[#14221B]"
          >
            Full Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            value={formData.fullName}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, fullName: e.target.value }))
            }
            placeholder="e.g., Srinivasa Rao"
            className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
          />
        </div>

        <div>
          <label
            htmlFor="mobileNumber"
            className="block text-sm font-semibold text-[#14221B]"
          >
            Mobile Number
          </label>
          <input
            id="mobileNumber"
            name="mobileNumber"
            type="tel"
            inputMode="numeric"
            required
            value={formData.mobileNumber}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, mobileNumber: e.target.value }))
            }
            placeholder="10-digit mobile number"
            className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
          />
        </div>

        <div>
          <label
            htmlFor="village"
            className="block text-sm font-semibold text-[#14221B]"
          >
            Village
          </label>
          <input
            id="village"
            name="village"
            type="text"
            required
            value={formData.village}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, village: e.target.value }))
            }
            placeholder="e.g., Pedapadu"
            className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
          />
        </div>

        <div>
          <label
            htmlFor="district"
            className="block text-sm font-semibold text-[#14221B]"
          >
            District
          </label>
          <input
            id="district"
            name="district"
            type="text"
            required
            value={formData.district}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, district: e.target.value }))
            }
            placeholder="e.g., Eluru"
            className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
          />
        </div>

        <div>
          <label
            htmlFor="landholdingType"
            className="block text-sm font-semibold text-[#14221B]"
          >
            Landholding Type
          </label>
          <select
            id="landholdingType"
            name="landholdingType"
            value={formData.landholdingType}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                landholdingType: e.target.value as LandholdingType,
              }))
            }
            className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
          >
            {LANDHOLDING_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="approximateLandArea"
            className="block text-sm font-semibold text-[#14221B]"
          >
            Approximate Land Area
          </label>
          <input
            id="approximateLandArea"
            name="approximateLandArea"
            type="text"
            value={formData.approximateLandArea}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                approximateLandArea: e.target.value,
              }))
            }
            placeholder="e.g., 2.5 acres (or 0 for landless)"
            className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="cropsGrown"
            className="block text-sm font-semibold text-[#14221B]"
          >
            Crops Grown
          </label>
          <input
            id="cropsGrown"
            name="cropsGrown"
            type="text"
            required
            value={formData.cropsGrown}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, cropsGrown: e.target.value }))
            }
            placeholder="e.g., Paddy, Cotton, Chilli"
            className="mt-1.5 w-full rounded-xl border border-[#14452F]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#14221B] placeholder:text-[#6B7C72] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
          />
        </div>
      </div>

      <div className="mt-7 flex justify-end border-t border-[#14452F]/10 pt-6">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14452F] px-6 py-3 text-sm font-semibold text-[#FAF8F3] shadow-sm transition-all duration-200 hover:bg-[#0F3624] active:scale-[0.98]"
        >
          Complete Registration
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
