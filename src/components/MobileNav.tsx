"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

type MobileNavProps = {
  links: Array<{ href: string; label: string }>;
};

export default function MobileNav({ links }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const menuId = useId();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
    toggleRef.current?.focus();
  }

  const overlay =
    isOpen && isMounted
      ? createPortal(
          <div className="mobile-nav__overlay">
            <button
              type="button"
              className="mobile-nav__backdrop"
              aria-label="Close menu"
              onClick={closeMenu}
            />
            <div
              className="mobile-nav__panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${menuId}-title`}
            >
              <div className="mobile-nav__panel-header">
                <p id={`${menuId}-title`} className="code-label">
                  Navigate
                </p>
                <button
                  ref={closeRef}
                  type="button"
                  className="mobile-nav__close"
                  aria-label="Close menu"
                  onClick={closeMenu}
                >
                  <span aria-hidden="true" className="mobile-nav__icon is-open">
                    <i />
                    <i />
                    <i />
                  </span>
                </button>
              </div>
              <nav id="mobile-nav-menu" className="mobile-nav__menu" aria-label="Site">
                {links.map((link) => (
                  <a key={link.href} href={link.href} onClick={closeMenu}>
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div className="mobile-nav sm:hidden">
        <button
          ref={toggleRef}
          type="button"
          className="mobile-nav__toggle"
          aria-expanded={isOpen}
          aria-controls="mobile-nav-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          onClick={() => setIsOpen((current) => !current)}
        >
          <span aria-hidden="true" className={`mobile-nav__icon ${isOpen ? "is-open" : ""}`}>
            <i />
            <i />
            <i />
          </span>
        </button>
      </div>
      {overlay}
    </>
  );
}
