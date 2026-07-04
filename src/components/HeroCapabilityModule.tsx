"use client";

import { useState } from "react";
import BrandLogo, { BrandLambdaMark } from "./BrandLogo";
import OfferLeadLink from "./OfferLeadLink";
import TrackedLink from "./TrackedLink";
import type { LeadType } from "@/lib/leads";

type HeroCapability = {
  label: string;
  leadType: LeadType;
};

type HeroCapabilityModuleProps = {
  capabilities: HeroCapability[];
};

const MOBILE_PREVIEW_COUNT = 4;

export default function HeroCapabilityModule({ capabilities }: HeroCapabilityModuleProps) {
  const [showAll, setShowAll] = useState(false);

  return (
    <div className="hero-module relative z-10 rounded-[1.5rem] border border-[rgba(37,99,235,0.26)] bg-[rgba(5,13,26,0.82)] p-3 shadow-2xl shadow-blue-950/40 backdrop-blur-xl sm:rounded-[2rem] sm:p-6">
      <div className="rounded-[1.2rem] border border-[rgba(37,99,235,0.34)] bg-[rgba(10,17,32,0.72)] p-4 sm:rounded-[1.5rem] sm:p-5">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2.5">
            <BrandLogo variant="icon" decorative className="h-6 w-6 shrink-0" />
            <p className="brand-eyebrow">Start here</p>
          </span>
          <span className="status-dot hidden sm:inline-flex">runtime active</span>
        </div>
        <div className="mt-4 grid gap-2 sm:mt-6 sm:grid-cols-2 sm:gap-3">
          {capabilities.map((capability, index) => {
            const hiddenOnMobile = !showAll && index >= MOBILE_PREVIEW_COUNT;
            return (
              <OfferLeadLink
                key={capability.label}
                href="#contact"
                leadType={capability.leadType}
                data-analytics-location="hero_capability"
                className={`capability-tile items-center gap-2 ${hiddenOnMobile ? "hidden sm:flex" : "flex"}`}
              >
                <BrandLambdaMark className="h-3.5 w-3.5 shrink-0" />
                <span>{capability.label}</span>
              </OfferLeadLink>
            );
          })}
        </div>
        {!showAll && capabilities.length > MOBILE_PREVIEW_COUNT ? (
          <div className="mt-3 flex flex-col gap-2 sm:hidden">
            <button
              type="button"
              className="hero-capability-more rounded-xl border border-[rgba(147,197,253,0.22)] bg-[rgba(37,99,235,0.1)] px-4 py-2.5 text-sm font-bold text-[var(--brand-blue-soft)]"
              onClick={() => setShowAll(true)}
            >
              Show more paths
            </button>
            <TrackedLink
              href="#offers"
              analyticsLocation="hero_module"
              analyticsLabel="See entry offers"
              className="text-center text-xs font-semibold text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white"
            >
              Or see all entry offers
            </TrackedLink>
          </div>
        ) : null}
        <TrackedLink
          href="#contact"
          analyticsLocation="hero_module"
          analyticsLabel="Request a Website Checkup"
          className="mt-4 hidden rounded-2xl bg-[var(--brand-blue)] p-4 text-white transition hover:bg-[#3b82f6] sm:mt-6 sm:block sm:p-5"
        >
          <p className="text-sm font-black uppercase tracking-[0.22em]">Primary CTA</p>
          <p className="font-display mt-2 text-xl font-semibold tracking-tight sm:text-2xl">Request a Website Checkup</p>
          <p className="mt-2 text-sm leading-6 text-blue-50">
            Fast entry offer. Useful for rescue, speed, design, development, audits, and the bigger systems work that can follow.
          </p>
        </TrackedLink>
      </div>
    </div>
  );
}
