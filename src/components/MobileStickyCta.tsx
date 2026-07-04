"use client";

import { useEffect, useState } from "react";
import TrackedLink from "./TrackedLink";

export default function MobileStickyCta() {
  const [nearContact, setNearContact] = useState(false);

  useEffect(() => {
    const contact = document.getElementById("contact");
    if (!contact) return;

    const observer = new IntersectionObserver(
      ([entry]) => setNearContact(entry?.isIntersecting ?? false),
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");

    function syncBodyClass() {
      if (media.matches && !nearContact) {
        document.body.classList.add("has-mobile-sticky-cta");
      } else {
        document.body.classList.remove("has-mobile-sticky-cta");
      }
    }

    syncBodyClass();
    media.addEventListener("change", syncBodyClass);
    return () => {
      document.body.classList.remove("has-mobile-sticky-cta");
      media.removeEventListener("change", syncBodyClass);
    };
  }, [nearContact]);

  return (
    <div
      className={`mobile-sticky-cta sm:hidden ${nearContact ? "is-hidden" : ""}`}
      aria-hidden={nearContact}
    >
      <TrackedLink
        href="#contact"
        analyticsLocation="mobile_sticky_cta"
        analyticsLabel="Request a checkup"
        className="mobile-sticky-cta__button magnetic-button"
      >
        <span>Request a checkup</span>
      </TrackedLink>
    </div>
  );
}
