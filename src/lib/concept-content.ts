// Content for the standalone /concept route only. Deliberately separate from
// src/lib/services.ts and src/app/page.tsx so the live homepage's copy can
// change independently and this experiment never has to touch shipped files.
import { SERVICE_PAGES } from "@/lib/services";
import type { LeadType } from "@/lib/leads";

export type ConceptModule = {
  code: string;
  name: string;
  signal: string;
  description: string;
  leadType: LeadType;
  cta: string;
  detailsHref: string;
};

const MODULE_SIGNALS: Record<string, string> = {
  "website-rescue": "stabilize",
  "speed-cleanup": "accelerate",
  "website-design-development": "construct",
  "technical-audit": "diagnose",
};

const MODULE_CTAS: Record<string, string> = {
  "website-rescue": "Request rescue help",
  "speed-cleanup": "Request a speed review",
  "website-design-development": "Talk through a website",
  "technical-audit": "Request an audit",
};

export const conceptModules: ConceptModule[] = SERVICE_PAGES.map((service, index) => ({
  code: `0${index + 1}`,
  name: service.name,
  signal: MODULE_SIGNALS[service.slug] ?? "engage",
  description: service.intro,
  leadType: service.leadType,
  cta: MODULE_CTAS[service.slug] ?? service.cta,
  detailsHref: `/services/${service.slug}`,
}));

export const conceptSystemOffers = [
  {
    name: "Software Systems",
    tag: "Custom web apps, portals, dashboards, internal tools",
    description:
      "Practical software for businesses that need a working system instead of another spreadsheet or half-finished idea.",
  },
  {
    name: "Automation Workflows",
    tag: "Operations, AI workflows, APIs, forms, CRM handoffs",
    description:
      "Connect the tools, cut the repetitive work, and build reliable pipelines that move information where it needs to go.",
  },
  {
    name: "Product & Launch Engineering",
    tag: "Finish, ship, and improve technical projects",
    description:
      "Turn complex product ideas, integrations, and stuck software projects into usable, launched systems.",
  },
];

export const conceptProcessSteps = [
  {
    title: "Clarify",
    body: "Define the real technical problem, business outcome, users, constraints, and fastest useful first move.",
  },
  {
    title: "Design",
    body: "Turn the messy idea into a buildable system plan with clear scope, interfaces, and delivery path.",
  },
  {
    title: "Build",
    body: "Ship the software, automation, cleanup, or audit with practical engineering and direct communication.",
  },
  {
    title: "Improve",
    body: "Use real usage, sales conversations, and operational feedback to harden the system and choose what's next.",
  },
];

export const conceptStats = [
  { value: 4, suffix: "", label: "Entry points into the system" },
  { value: 4, suffix: "", label: "Phase build process" },
  { value: 1, suffix: "", label: "Founder on every thread" },
  { value: 1, suffix: " business day", label: "Typical first reply", isDaySuffix: true },
];

export const conceptFounderSignals = [
  "Direct conversations with Andrew, not a handoff maze or faceless agency layer.",
  "The same person mapping the problem is the person shaping the build.",
  "Websites, automations, and systems stay practical, secure-minded, and launch-focused.",
];
