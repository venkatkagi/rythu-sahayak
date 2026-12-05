"use client";

import Link from "next/link";
import { useState } from "react";
import { CloseIcon, MenuIcon, SproutLogoIcon } from "./Icons";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Schemes", href: "/schemes" },
  { label: "Register", href: "/register" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#14452F]/10 bg-[#FAF8F3]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#14221B] transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14452F] text-[#FAF8F3] shadow-sm">
            <SproutLogoIcon className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#14452F]">
            Rythu Sahayak
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#35493E] transition-colors hover:text-[#14452F]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/register"
            className="inline-flex items-center justify-center rounded-xl bg-[#14452F] px-4 py-2 text-sm font-semibold text-[#FAF8F3] shadow-sm transition-all duration-200 hover:bg-[#0F3624] active:scale-[0.98]"
          >
            Register Now
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          className="inline-flex items-center justify-center rounded-lg p-2 text-[#14452F] hover:bg-[#E6EFE9] md:hidden"
        >
          {mobileMenuOpen ? (
            <CloseIcon className="h-6 w-6" />
          ) : (
            <MenuIcon className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <div className="border-t border-[#14452F]/10 bg-[#FAF8F3] px-4 pb-5 pt-3 md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col space-y-1"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-[#2A3B32] transition-colors hover:bg-[#E6EFE9] hover:text-[#14452F]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2">
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex w-full items-center justify-center rounded-xl bg-[#14452F] px-4 py-2.5 text-base font-semibold text-[#FAF8F3] shadow-sm transition-colors hover:bg-[#0F3624]"
              >
                Register Now
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
