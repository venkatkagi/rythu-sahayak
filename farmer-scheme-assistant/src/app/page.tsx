import { AccessibilitySection } from "@/components/AccessibilitySection";
import { FeaturedSchemesSection } from "@/components/FeaturedSchemesSection";
import { HeroSection } from "@/components/HeroSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { Navbar } from "@/components/Navbar";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F3] text-[#14221B]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <FeaturedSchemesSection />
        <AccessibilitySection />
      </main>
    </div>
  );
}
