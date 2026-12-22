"use client";
import { useEffect } from "react";
import { track } from "@/lib/events";

/** Records that a page was viewed. Labels name the page’s subject and never the visitor. */
export function TrackView({ event, subject }: { event: string; subject: string }) {
  useEffect(() => track(event, { subject }), [event, subject]);
  return null;
}
