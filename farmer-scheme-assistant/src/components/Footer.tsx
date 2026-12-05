import Link from "next/link";
import { SproutLogoIcon } from "./Icons";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#14452F]/10 bg-[#F4F0E6]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-md">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[#14452F]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14452F] text-[#FAF8F3]">
                <SproutLogoIcon className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                Rythu Sahayak
              </span>
            </Link>
            <p className="mt-3 text-sm font-semibold text-[#14452F]">
              Project: Bridging the Information Gap
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A5D52]">
              A digital solution to improve farmers&apos; awareness and access
              to government welfare schemes, crop insurance, and subsidies via
              phone calls and SMS.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 sm:gap-8"
          >
            <Link
              href="/"
              className="text-sm font-medium text-[#2A3B32] transition-colors hover:text-[#14452F]"
            >
              Home
            </Link>
            <Link
              href="/schemes"
              className="text-sm font-medium text-[#2A3B32] transition-colors hover:text-[#14452F]"
            >
              Schemes
            </Link>
            <Link
              href="/register"
              className="text-sm font-medium text-[#2A3B32] transition-colors hover:text-[#14452F]"
            >
              Register
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#14452F]/10 pt-6 text-xs text-[#5F7066] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Rythu Sahayak. Built for farmer accessibility.</p>
          <p>Informational preview with sample scheme data.</p>
        </div>
      </div>
    </footer>
  );
}
