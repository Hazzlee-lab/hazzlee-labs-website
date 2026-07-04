"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import OfferLeadLink from "@/components/OfferLeadLink";
import { prefersReducedMotion } from "@/lib/motion";
import type { ConceptModule } from "@/lib/concept-content";

type Concept2ModulesProps = {
  modules: ConceptModule[];
};

const IGNITE_STAGGER_MS = 140;

// Same ignite-on-scroll module deck as /concept (shares its .concept-module
// styles); only the section copy differs for the concept-2 narrative.
export default function Concept2Modules({ modules }: Concept2ModulesProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>(".concept-module"));

    if (prefersReducedMotion()) {
      cards.forEach((card) => card.classList.add("is-ignited"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const card = entry.target as HTMLElement;
          const index = Number(card.dataset.index ?? 0);
          window.setTimeout(() => card.classList.add("is-ignited"), index * IGNITE_STAGGER_MS);
          observer.unobserve(card);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.3 },
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="modules" data-section-label="Entry Modules" className="concept-section">
      <div className="concept-section__head">
        <span className="concept-eyebrow">Entry modules // deploy</span>
        <h2 className="concept-section__title">Out of the matrix, into the work.</h2>
        <p className="concept-section__body">
          Four real entry offers &mdash; rescue, speed, build, audit &mdash; ignite one at a time as you
          arrive from the dive. Same offers as the live site, staged inside the system you just watched
          assemble.
        </p>
      </div>

      <div ref={gridRef} className="concept-modules">
        {modules.map((module, index) => (
          <article key={module.name} className="concept-module" data-index={index}>
            <div className="concept-module__head">
              <span className="concept-module__code">{module.code} / entry</span>
              <span className="concept-module__signal">
                <i aria-hidden="true" />
                {module.signal}
              </span>
            </div>
            <h3 className="concept-module__title">{module.name}</h3>
            <p className="concept-module__body">{module.description}</p>
            <OfferLeadLink
              href="#contact"
              leadType={module.leadType}
              data-analytics-location="concept2_modules"
              className="concept-module__link"
            >
              <span>{module.cta}</span>
              <span className="concept-module__arrow" aria-hidden="true">
                &rarr;
              </span>
            </OfferLeadLink>
            <div>
              <Link
                href={module.detailsHref}
                className="concept-module__link"
                style={{ marginTop: "0.6rem", color: "rgba(203, 213, 225, 0.6)", fontSize: "0.78rem" }}
              >
                More about this offer
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
