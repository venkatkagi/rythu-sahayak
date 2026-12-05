import { HOW_IT_WORKS_STEPS, type HowItWorksStep } from "@/data/schemes";
import {
  ClipboardUserIcon,
  MessageSmsIcon,
  SearchSchemesIcon,
} from "./Icons";

function StepIcon({ icon }: { icon: HowItWorksStep["icon"] }) {
  switch (icon) {
    case "register":
      return <ClipboardUserIcon className="h-6 w-6" />;
    case "discover":
      return <SearchSchemesIcon className="h-6 w-6" />;
    case "notify":
      return <MessageSmsIcon className="h-6 w-6" />;
  }
}

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-[#14452F]/8 bg-[#F4F0E6]/60 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2D6A4F]">
            How It Works
          </p>
          <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#14221B] sm:text-4xl">
            Three Simple Steps to Your Benefits
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4A5D52] sm:text-lg">
            No complex portals or paperwork confusion. Register once and stay
            informed about schemes meant for your farm.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <div
              key={step.stepNumber}
              className="group relative flex flex-col rounded-2xl border border-[#14452F]/10 bg-white p-7 shadow-[0_8px_28px_-12px_rgba(20,69,47,0.1)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#14452F]/25 hover:shadow-[0_14px_34px_-12px_rgba(20,69,47,0.16)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6EFE9] text-[#14452F] transition-colors group-hover:bg-[#14452F] group-hover:text-[#FAF8F3]">
                  <StepIcon icon={step.icon} />
                </div>
                <span className="font-display text-sm font-bold tracking-wider text-[#14452F]/45">
                  STEP {step.stepNumber}
                </span>
              </div>

              <h3 className="mt-6 font-display text-xl font-semibold text-[#14221B]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4A5D52] sm:text-base">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
