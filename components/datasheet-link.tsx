"use client";
import { track } from "@/lib/events";
import { Arrow } from "./ui";

export function DatasheetLink({ href, model }: { href: string; model: string }) {
  return <a className="link" href={href} target="_blank" rel="noopener" onClick={() => track("datasheet_download", { subject: model })}>Open the datasheet on Hikvision’s site<span className="sr"> (PDF, opens in a new tab)</span> <Arrow /></a>;
}
