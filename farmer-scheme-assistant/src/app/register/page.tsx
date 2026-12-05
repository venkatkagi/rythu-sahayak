import type { Metadata } from "next";
import { FarmerRegistrationForm } from "@/components/FarmerRegistrationForm";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Farmer Registration | Rythu Sahayak",
  description:
    "Register your basic farming details to receive relevant government scheme updates via phone calls and SMS.",
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F3] text-[#14221B]">
      <Navbar />
      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2D6A4F]">
              Farmer Registration
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#14221B] sm:text-4xl">
              Register Your Farming Details
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#4A5D52]">
              Share a few simple details so we can match relevant government
              schemes and send timely updates to your mobile phone.
            </p>
          </div>

          <div className="mt-8">
            <FarmerRegistrationForm />
          </div>
        </div>
      </main>
    </div>
  );
}
