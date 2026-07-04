import Link from "next/link";
import type { CSSProperties } from "react";
import { BrandHeaderLogo } from "@/components/BrandLogo";
import TrackedLink from "@/components/TrackedLink";
import ConceptLatticeSphere from "./ConceptLatticeSphere";

const navLinks = [
  { href: "#modules", label: "Entry Modules" },
  { href: "#systems", label: "Systems" },
  { href: "#founder", label: "Founder" },
  { href: "#contact", label: "Contact" },
];

const cornerTags = [
  { className: "left-5 top-24", label: "[ concept.build ]" },
  { className: "right-5 top-24", label: "not live // preview" },
  { className: "bottom-8 left-5", label: "boot -> compile -> deploy" },
];

function KineticRow({ text, accent = false, baseDelay = 0 }: { text: string; accent?: boolean; baseDelay?: number }) {
  const letters = Array.from(text);

  return (
    <span className={`concept-hero__title-row ${accent ? "concept-hero__title-row--accent" : ""}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {letters.map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            className="concept-hero__letter"
            style={{ "--i": baseDelay + index } as CSSProperties}
          >
            {letter === " " ? "\u00A0" : letter}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function ConceptHero() {
  return (
    <section id="top" className="concept-hero">
      <ConceptLatticeSphere />
      <div aria-hidden="true" className="concept-hero__vignette" />

      {cornerTags.map((tag) => (
        <span key={tag.label} className={`concept-corner-tag ${tag.className}`}>
          {tag.label}
        </span>
      ))}

      <header className="concept-hero__header">
        <Link href="/" className="inline-flex items-center" aria-label="Hazzlee Labs home">
          <BrandHeaderLogo />
        </Link>
        <nav className="concept-hero__nav" aria-label="Concept sections">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <TrackedLink
          href="#contact"
          analyticsLocation="concept_header"
          analyticsLabel="Start a build"
          className="magnetic-button inline-flex rounded-xl px-4 py-2 text-sm font-semibold text-white"
        >
          <span>Start a build</span>
        </TrackedLink>
      </header>

      <div className="concept-hero__content">
        <span className="concept-hero__status">
          <i aria-hidden="true" />
          sys.boot // runtime initializing
        </span>

        <h1 className="concept-hero__title">
          <KineticRow text="Intelligent systems" baseDelay={0} />
          <KineticRow text="for practical business" baseDelay={20} />
          <KineticRow text="outcomes." accent baseDelay={44} />
        </h1>

        <p className="concept-hero__copy">
          Hazzlee Labs builds intelligent software, automation, websites, and engineering systems. This is a
          cinematic concept build of the front door &mdash; same offers, same founder, a different first impression.
        </p>

        <div className="concept-hero__actions">
          <TrackedLink
            href="#contact"
            analyticsLocation="concept_hero"
            analyticsLabel="Request a website checkup"
            className="magnetic-button rounded-xl px-6 py-3 text-center text-sm font-bold text-white"
          >
            <span>Request a website checkup</span>
          </TrackedLink>
          <TrackedLink
            href="#modules"
            analyticsLocation="concept_hero"
            analyticsLabel="See entry modules"
            className="ghost-button rounded-xl px-6 py-3 text-center text-sm font-bold text-white"
          >
            See entry modules
          </TrackedLink>
        </div>
      </div>

      <div className="concept-hero__scroll-cue" aria-hidden="true">
        <span />
        scroll
      </div>
    </section>
  );
}
