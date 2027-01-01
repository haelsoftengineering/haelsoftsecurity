"use client";
import { useState } from "react";
import { families } from "@/lib/content";
import { familySlugs, type FamilySlug } from "@/lib/details";
import { brandOf, models, type Brand, type Model } from "@/lib/models";
import { ModelCard } from "./cards";
import { EnquireLink } from "./ui";

const unique = <T,>(values: T[]) => [...new Set(values)];
const familyName = (slug: FamilySlug) => families.find((f) => familySlugs[f.name] === slug)!.name;
const filters = {
  brand: { label: "Brand", value: (m: Model) => brandOf(m) as string },
  family: { label: "Family", value: (m: Model) => familyName(m.family) },
  shape: { label: "Type", value: (m: Model) => m.shape as string },
  resolution: { label: "Resolution", value: (m: Model) => (m.megapixels ? `${m.megapixels} MP` : "") },
  technology: { label: "Technology", value: (m: Model) => m.technology },
  use: { label: "Best for", value: (m: Model) => m.use },
};
type Key = keyof typeof filters;
const keys = Object.keys(filters) as Key[];
const none: Record<Key, string> = { brand: "", family: "", shape: "", resolution: "", technology: "", use: "" };
/** How many products a list shows before the visitor asks for more. */
const step = 12;
/** Lets “DS2CD1023” find “DS-2CD1023G0E-I”. */
const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

export function Finder({ family, brand }: { family?: FamilySlug; brand?: Brand }) {
  const list = models.filter((m) => (!family || m.family === family) && (!brand || brandOf(m) === brand));
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState(none);
  const [limit, setLimit] = useState(step);
  const words = query.split(/\s+/).map(plain).filter(Boolean);
  const shown = list.filter((m) => {
    const text = plain([brandOf(m), m.label, m.title, m.model, m.shape, m.technology, m.use, familyName(m.family), ...m.facts].join(" "));
    return words.every((w) => text.includes(w))
      && keys.every((key) => !chosen[key] || filters[key].value(m) === chosen[key]);
  });
  const filtered = query !== "" || Object.values(chosen).some(Boolean);
  const clear = () => { setQuery(""); setChosen(none); setLimit(step); };
  const choose = (key: Key, value: string) => { setChosen({ ...chosen, [key]: value }); setLimit(step); };
  /** A brand page offers its families as buttons, so the long list opens one group at a time. */
  const groups = brand ? families.map((f) => ({ name: f.name, short: f.short, count: list.filter((m) => familyName(m.family) === f.name).length })).filter((g) => g.count) : [];

  return (
    <div id="models" className="models">
      <form className="finder" role="search" aria-label="Product models" onSubmit={(e) => e.preventDefault()}>
        {groups.length > 1 && (
          <div className="chips" role="group" aria-label="Filter by product family">
            {[{ name: "", short: "All", count: list.length }, ...groups].map((g) => <button key={g.name} type="button" aria-pressed={chosen.family === g.name} onClick={() => choose("family", g.name)}>{g.short} <small>{g.count}</small></button>)}
          </div>
        )}
        <div className="field finder-search">
          <label htmlFor="finder-query">Search by model number or feature</label>
          <input id="finder-query" type="search" autoComplete="off" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(step); }} />
        </div>
        {keys.filter((key) => key !== "family" || !groups.length).map((key) => ({ key, options: unique(list.map(filters[key].value).filter(Boolean)).sort((a, b) => a.localeCompare(b, "en", { numeric: true })) })).filter(({ options }) => options.length > 1).map(({ key, options }) => (
          <div className="field" key={key}>
            <label htmlFor={`finder-${key}`}>{filters[key].label}</label>
            <select id={`finder-${key}`} value={chosen[key]} onChange={(e) => choose(key, e.target.value)}>
              <option value="">Any</option>
              {options.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
        ))}
      </form>
      <div className="finder-count">
        <p role="status">{shown.length > limit ? `Showing ${limit} of ${shown.length} models` : shown.length === 1 ? "1 model" : `${shown.length} models`}</p>
        {filtered && <button type="button" className="link" onClick={clear}>Clear search and filters</button>}
      </div>
      <ul>
        {/* Later cards stay in the page, hidden, so search engines can still follow their links. */}
        {shown.map((m, i) => <ModelCard key={m.model ?? m.title} model={m} hidden={i >= limit} />)}
        {shown.length <= limit && <li className="ask">
          <h3>{shown.length ? "Have another model in mind?" : "No listed model matches"}</h3>
          <p>{shown.length ? "Send us its number, and we will check whether it suits your site." : "This list is not the full range. Tell us what you need, and we will look for it."}</p>
          <div className="card-actions"><EnquireLink className="button small" context={{ type: "quote", source: "Product search: other model" }}>Ask about a model</EnquireLink></div>
        </li>}
      </ul>
      {shown.length > limit && <button type="button" className="button dark more" onClick={() => setLimit(limit + step)}>Show {Math.min(step, shown.length - limit)} more</button>}
    </div>
  );
}
