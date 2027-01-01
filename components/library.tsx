"use client";
import { useState } from "react";
import { to } from "@/lib/config";
import { track } from "@/lib/events";
import { Arrow } from "./ui";

export type LibraryItem = { kind: "Guide" | "Datasheet"; name: string; text: string; href: string; /** The maker whose site holds the file. */ external?: string };
const kinds = ["All", "Guide", "Datasheet"] as const;

export function Library({ items }: { items: LibraryItem[] }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<(typeof kinds)[number]>("All");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((i) => (kind === "All" || i.kind === kind) && words.every((w) => `${i.name} ${i.text}`.toLowerCase().includes(w)));

  return (
    <>
      <form className="library-tools" role="search" aria-label="Resources" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="library-query">Search guides and datasheets</label>
          <input id="library-query" type="search" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="chips" role="group" aria-label="Filter by type">
          {kinds.map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{k === "All" ? "All" : `${k}s`}</button>)}
        </div>
      </form>
      <p role="status" className="small-note">{shown.length === 0 ? "Nothing matches. Try another word." : shown.length === 1 ? "1 resource" : `${shown.length} resources`}</p>
      <ul className="link-cards">
        {shown.map((i) => (
          <li key={i.href}>
            <a href={i.external ? i.href : to(i.href)} {...(i.external && { target: "_blank", rel: "noopener", onClick: () => track("datasheet_download", { subject: i.name }) })}>
              <span className="category">{i.kind}</span>
              <b>{i.name}</b>
              <span>{i.text}</span>
              <span className="go">{i.external ? `Open the PDF on ${i.external}’s site` : "Read the guide"}{i.external && <span className="sr"> (opens in a new tab)</span>} <Arrow /></span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
