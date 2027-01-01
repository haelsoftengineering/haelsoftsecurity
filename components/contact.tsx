"use client";
import type { ReactNode } from "react";
import { phoneHref, whatsappHref } from "@/lib/config";
import { track } from "@/lib/events";
import { EnquireLink } from "./ui";

/**
 * Calls or opens WhatsApp once the verified number is configured. Until then it opens the
 * enquiry form with that contact method chosen, so the button always does something useful.
 */
export function ContactAction({ channel, source, product, className, children }: { channel: "phone" | "whatsapp"; source: string; /** Named in the WhatsApp message, so the visitor does not have to type it. */ product?: string; className?: string; children: ReactNode }) {
  const href = channel === "phone" ? phoneHref : whatsappHref && product ? `${whatsappHref}?text=${encodeURIComponent(`Hello Haelsoft Security, I am interested in the ${product}. Please send me the price and availability.`)}` : whatsappHref;
  if (!href)
    return (
      <EnquireLink className={className} context={{ source, product, contactMethod: channel === "phone" ? "Phone" : "WhatsApp" }}>
        {children}
      </EnquireLink>
    );
  return (
    <a className={className} href={href} onClick={() => track(channel === "phone" ? "phone_click" : "whatsapp_click", { source })}>
      {children}
    </a>
  );
}

export function ContactBar() {
  return (
    <nav className="contact-bar" aria-label="Quick contact">
      <ContactAction channel="phone" source="Mobile bar">Call</ContactAction>
      <ContactAction channel="whatsapp" source="Mobile bar">WhatsApp</ContactAction>
      <EnquireLink className="primary" context={{ type: "quote", source: "Mobile bar" }}>Get a quote</EnquireLink>
    </nav>
  );
}
