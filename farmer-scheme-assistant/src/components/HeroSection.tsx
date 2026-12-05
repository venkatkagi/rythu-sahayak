import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, PhoneIcon } from "./Icons";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left content */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full border border-[#14452F]/20 bg-[#14452F] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#FAF8F3]">
                Bridging the Information Gap
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#14452F]/15 bg-[#E6EFE9] px-3.5 py-1.5 text-xs font-semibold text-[#14452F]">
                <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-[#14452F]" />
                <span>Works on basic mobile phones via Calls &amp; SMS</span>
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-[#14221B] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              The Right Government Schemes.{" "}
              <span className="text-[#14452F]">Reaching Every Farmer.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base font-medium text-[#14452F] sm:text-lg">
              A digital solution to improve farmers&apos; awareness and access
              to government welfare schemes.
            </p>

            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#4A5D52] sm:text-lg">
              Discover government schemes, subsidies and agricultural benefits
              suited to your farming needs. Get the information you need without
              complicated procedures.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href="/schemes"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14452F] px-6 py-3.5 text-base font-semibold text-[#FAF8F3] shadow-[0_10px_24px_-10px_rgba(20,69,47,0.45)] transition-all duration-200 hover:bg-[#0F3624] active:scale-[0.98]"
              >
                Find Schemes
                <ArrowRightIcon className="h-4 w-4" />
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-xl border border-[#14452F]/25 bg-white px-6 py-3.5 text-base font-semibold text-[#14452F] shadow-sm transition-all duration-200 hover:border-[#14452F]/50 hover:bg-[#E6EFE9]/50 active:scale-[0.98]"
              >
                Register as a Farmer
              </Link>
            </div>
          </div>

          {/* Right agricultural visual */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#14452F]/12 bg-[#E6EFE9] shadow-[0_22px_50px_-16px_rgba(20,69,47,0.22)]">
                <Image
                  src="/images/hero-farmer.jpg"
                  alt="Indian farmer standing in lush green irrigated paddy fields during morning sunlight"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#14221B]/55 via-[#14221B]/15 to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl border border-white/25 bg-[#FAF8F3]/95 px-4 py-3 shadow-lg backdrop-blur-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2D6A4F]">
                      Direct Farmer Support
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#14221B]">
                      Scheme alerts via voice calls &amp; SMS
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14452F] text-[#FAF8F3]">
                    <PhoneIcon className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
