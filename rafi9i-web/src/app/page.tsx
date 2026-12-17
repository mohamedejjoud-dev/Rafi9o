/**
 * Rafi9i — Public landing page (Developer 1)
 * Server-rendered, static demo content only: the landing works even
 * when the backend is unavailable. Space HomePage order:
 * hero → schools marquee → pillars → journey → preview → pricing → CTA.
 * Per-element reveals live inside the sections (space Reveal);
 * only the closing CTA is wrapped here (diagonal), as in the space.
 */
import type { Metadata } from "next";
import PublicShell from "@/components/navigation/PublicShell";
import JsonLd from "@/components/seo/JsonLd";
import Hero from "@/components/marketing/Hero";
import ProductPillars from "@/components/marketing/ProductPillars";
import HowItWorks from "@/components/marketing/HowItWorks";
import ProductPreview from "@/components/marketing/ProductPreview";
import PricingPreview from "@/components/marketing/PricingPreview";
import FinalCTA from "@/components/marketing/FinalCTA";
import { SpaceMotionStyles, SpaceReveal } from "@/components/marketing/space-motion";
import { buildMetadata } from "@/lib/metadata";
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = buildMetadata({
  title: "Rafi9i — Ton parcours commence par mieux te connaître",
  description:
    "Découvre les domaines qui te correspondent, développe tes soft skills et construis ton parcours académique et professionnel — évaluation de base gratuite pour les lycéens et étudiants du Maroc.",
  path: "/",
});

/** Space schools marquee: quiet ruled strip between hero and pillars. */
const MARQUEE_SCHOOLS = [
  "CPGE", "ENSA", "ENSIAS", "EMI", "ENCG", "ISCAE",
  "UM6P", "Médecine", "IAV", "1337", "Al Akhawayn", "ENSAM",
];

function SchoolsMarquee() {
  return (
    <div className="border-y border-[#bcc7ae] py-5 dark:border-[#4f6049]" aria-hidden>
      <div className="hrp-marquee">
        <div className="hrp-marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="flex items-center">
              {MARQUEE_SCHOOLS.map((name) => (
                <span
                  key={`${copy}-${name}`}
                  className="font-display flex items-center gap-12 px-6 text-xl font-extrabold tracking-tight text-[#5b6654] dark:text-[#a9b59e]"
                >
                  {name}
                  <span className="h-2 w-2 rounded-full bg-orange-500" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <PublicShell>
      <SpaceMotionStyles />
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <Hero />
      <SchoolsMarquee />
      <ProductPillars />
      <HowItWorks />
      <ProductPreview />
      <PricingPreview />
      <SpaceReveal variant="diagonal">
        <FinalCTA />
      </SpaceReveal>
    </PublicShell>
  );
}
