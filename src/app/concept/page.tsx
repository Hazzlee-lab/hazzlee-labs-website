import type { Metadata } from "next";
import AnalyticsDelegate from "@/components/AnalyticsDelegate";
import BrandLogo from "@/components/BrandLogo";
import LazyContactConsole from "@/components/LazyContactConsole";
import LazyProcessTimeline from "@/components/LazyProcessTimeline";
import LazySystemMap from "@/components/LazySystemMap";
import MobileStickyCta from "@/components/MobileStickyCta";
import SiteFooter from "@/components/SiteFooter";
import TrackedLink from "@/components/TrackedLink";
import ConceptCursor from "@/components/concept/ConceptCursor";
import ConceptFounder from "@/components/concept/ConceptFounder";
import ConceptHero from "@/components/concept/ConceptHero";
import ConceptOfferDeck from "@/components/concept/ConceptOfferDeck";
import ConceptStats from "@/components/concept/ConceptStats";
import { conceptModules, conceptProcessSteps, conceptSystemOffers } from "@/lib/concept-content";
import "./concept.css";

export const metadata: Metadata = {
  title: "Concept: Boot Sequence",
  description:
    "An internal-only cinematic concept build of the Hazzlee Labs homepage. Not linked from the live site.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function ConceptPage() {
  return (
    <main id="content" className="concept-page brand-shell min-h-screen text-white">
      <AnalyticsDelegate />
      <ConceptCursor />

      <ConceptHero />
      <ConceptOfferDeck modules={conceptModules} />
      <LazySystemMap offers={conceptSystemOffers} />

      <div className="section-bridge border-y border-[rgba(37,99,235,0.16)] bg-[rgba(5,13,26,0.68)]">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-7 px-6 py-14 sm:px-8 lg:px-10">
          <BrandLogo variant="wordmark" className="h-5 w-auto opacity-90 sm:h-6" />
          <p className="section-bridge__line text-center text-lg leading-8 text-slate-300 sm:text-xl">
            The system can expand &mdash; but the work always starts with clarity.
          </p>
        </div>
      </div>

      <LazyProcessTimeline steps={conceptProcessSteps} />
      <ConceptFounder />

      <section className="concept-section">
        <div className="concept-section__head">
          <span className="concept-eyebrow">Runtime readout</span>
          <h2 className="concept-section__title">The structure behind the cinematics.</h2>
          <p className="concept-section__body">
            No invented growth numbers &mdash; just the honest shape of how the studio actually runs.
          </p>
        </div>
        <ConceptStats />
      </section>

      <section className="concept-section">
        <div className="concept-cta">
          <span className="concept-eyebrow">Ready when you are</span>
          <h2 className="concept-section__title" style={{ marginInline: "auto" }}>
            Bring the rough version. The job is to make it clear enough to act on.
          </h2>
          <p className="concept-section__body" style={{ marginInline: "auto" }}>
            Send the short version of what you need to build, fix, automate, audit, or launch.
          </p>
          <TrackedLink
            href="#contact"
            analyticsLabel="Open a work request"
            analyticsLocation="concept_mid_cta"
            className="magnetic-button mt-7 inline-flex rounded-xl px-6 py-3 text-sm font-bold text-white"
          >
            <span>Open a work request</span>
          </TrackedLink>
        </div>
      </section>

      <LazyContactConsole />
      <SiteFooter />
      <MobileStickyCta />
    </main>
  );
}
