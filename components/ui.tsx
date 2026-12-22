"use client";
import type { ReactNode } from "react";
import { openEnquiry, track, type EnquiryContext } from "@/lib/events";

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <path d="M2 2h7v28H2zM23 2h7v28h-7z" fill="currentColor" />
      <path d="M9 12.6 23 8v16L9 19.4z" fill="var(--color-signal)" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <Mark />
      <span className="logo-words"><b>Haelsoft</b> <span>Security</span></span>
    </span>
  );
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow"><svg viewBox="0 0 14 16" aria-hidden="true"><path d="M0 4.6 14 0v16L0 11.4z" fill="currentColor" /></svg>{children}</p>;
}

/** Opens the enquiry form with what the visitor was looking at already filled in. */
export function EnquireLink({ context, className, children, onClick }: { context: EnquiryContext; className?: string; children: ReactNode; onClick?: () => void }) {
  return (
    <a
      href="#enquiry"
      className={className}
      onClick={() => {
        track(context.type === "survey" ? "consultation_cta_click" : "quote_cta_click", { source: context.source });
        openEnquiry(context);
        onClick?.();
      }}
    >
      {children}
    </a>
  );
}

/** A visible note for the site owner. Every one of these must be gone before launch. */
export function Pending({ children }: { children: ReactNode }) {
  return <span className="pending">{children}</span>;
}
