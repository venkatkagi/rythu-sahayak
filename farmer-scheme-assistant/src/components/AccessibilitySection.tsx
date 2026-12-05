import Link from "next/link";
import { ArrowRightIcon, MessageSmsIcon, PhoneIcon } from "./Icons";

export function AccessibilitySection() {
  return (
    <section className="pb-16 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#14452F] px-6 py-12 text-[#FAF8F3] shadow-[0_24px_60px_-20px_rgba(20,69,47,0.35)] sm:px-12 sm:py-16 lg:px-16">
          {/* Subtle decorative pattern */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#2D7A53]/25 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#1E5E40]/40 blur-2xl"
          />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center rounded-full border border-[#FAF8F3]/20 bg-[#FAF8F3]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#D6E7DC]">
                Built for Every Household
              </span>

              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Government Benefits Should Reach Every Farmer.
              </h2>

              <p className="mt-4 text-base leading-relaxed text-[#E2ECE5] sm:text-lg">
                You do not need a smartphone, mobile internet, or complex app
                knowledge to stay updated. Rythu Sahayak delivers clear scheme
                guidance directly through simple voice phone calls and SMS
                messages that work on any basic keypad phone.
              </p>

              <div className="mt-8">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FAF8F3] px-5 py-3 text-sm font-semibold text-[#14452F] shadow-sm transition-all duration-200 hover:bg-[#EAE4D5] active:scale-[0.98]"
                >
                  Register Your Phone Number
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="rounded-2xl border border-white/15 bg-white/8 p-6 backdrop-blur-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6E7DC] text-[#14452F]">
                  <PhoneIcon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-white">
                  Voice Phone Calls
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D6E7DC]">
                  Easy-to-follow spoken updates explaining which schemes fit
                  your crops, required documents, and where to apply.
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/8 p-6 backdrop-blur-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6E7DC] text-[#14452F]">
                  <MessageSmsIcon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-white">
                  Simple SMS Alerts
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D6E7DC]">
                  Timely text reminders for registration deadlines, subsidy
                  windows, and installment dates on any basic phone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
