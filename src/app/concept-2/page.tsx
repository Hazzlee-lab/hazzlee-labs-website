import type { Metadata } from "next";
import AnalyticsDelegate from "@/components/AnalyticsDelegate";
import BrandLogo from "@/components/BrandLogo";
import LazyContactConsole from "@/components/LazyContactConsole";
import MobileStickyCta from "@/components/MobileStickyCta";
import SiteFooter from "@/components/SiteFooter";
import TrackedLink from "@/components/TrackedLink";
import Concept2Cursor from "@/components/concept2/Concept2Cursor";
import Concept2Founder from "@/components/concept2/Concept2Founder";
import Concept2Hero from "@/components/concept2/Concept2Hero";
import Concept2Lenis from "@/components/concept2/Concept2Lenis";
import Concept2Modules from "@/components/concept2/Concept2Modules";
import Concept2Orbit from "@/components/concept2/Concept2Orbit";
import { conceptModules } from "@/lib/concept-content";
import { concept2CredibilityPoints } from "@/lib/concept2-content";
import "../concept/concept.css";
import "./concept2.css";

export const metadata: Metadata = {
  title: "Concept 2: Matrix Dive",
  description:
    "An internal-only cinematic concept build of the Hazzlee Labs homepage, driven by AI-generated video scrubbed frame by frame on scroll. Not linked from the live site.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

function ProofSection() {
  return (
    <section id="proof" className="concept-section">
      <div className="concept-section__head">
        <span className="concept-eyebrow">Why Hazzlee Labs</span>
        <h2 className="concept-section__title">
          Technical enough to solve the hard part. Practical enough to ship.
        </h2>
      </div>
      <div className="concept2-proof">
        {concept2CredibilityPoints.map((point) => (
          <article key={point.title} className="concept2-proof__card">
            <h3>{point.title}</h3>
            <p>{point.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function Concept2Page() {
  return (
    <main id="content" className="concept-page concept2-page brand-shell min-h-screen text-white">
      <AnalyticsDelegate />
      <Concept2Cursor />
      <Concept2Lenis />

      <Concept2Hero />
      <Concept2Modules modules={conceptModules} />
      <Concept2Orbit />
      <Concept2Founder />

      <div className="section-bridge border-y border-[rgba(37,99,235,0.16)] bg-[rgba(5,13,26,0.68)]">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-7 px-6 py-14 sm:px-8 lg:px-10">
          <BrandLogo variant="wordmark" className="h-5 w-auto opacity-90 sm:h-6" />
          <p className="section-bridge__line text-center text-lg leading-8 text-slate-300 sm:text-xl">
            The system can expand &mdash; but the work always starts with clarity.
          </p>
        </div>
      </div>

      <ProofSection />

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
            analyticsLocation="concept2_mid_cta"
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
