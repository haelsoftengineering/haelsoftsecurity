"use client";
import { track } from "@/lib/events";
import { Arrow } from "./ui";

export function DatasheetLink({ href, model, brand }: { href: string; model: string; brand: string }) {
  return <a className="link" href={href} target="_blank" rel="noopener" onClick={() => track("datasheet_download", { subject: model })}>Open the datasheet on {brand}’s site<span className="sr"> (PDF, opens in a new tab)</span> <Arrow /></a>;
}
