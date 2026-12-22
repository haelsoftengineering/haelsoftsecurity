import type { EnquiryType } from "./enquiry.ts";

export type EnquiryContext = {
  type?: EnquiryType;
  solution?: string;
  product?: string;
  customerType?: string;
  contactMethod?: string;
  description?: string;
  /** Where on the site the enquiry started. Stored with the lead. */
  source: string;
};

export const openEnquiry = (detail: EnquiryContext) =>
  window.dispatchEvent(new CustomEvent<EnquiryContext>("haelsoft:enquire", { detail }));

type Layer = { dataLayer?: Record<string, unknown>[] };

/** Sends an event name and non-personal labels only. Never pass form values here. */
export function track(event: string, labels: Record<string, string> = {}) {
  (window as unknown as Layer).dataLayer?.push({ event, ...labels });
}
