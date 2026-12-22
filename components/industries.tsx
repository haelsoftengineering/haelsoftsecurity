"use client";
import { useState } from "react";
import { to } from "@/lib/config";
import { industries } from "@/lib/content";
import { industryPath } from "@/lib/routes";
import { Icon } from "./icons";
import { Arrow, Eyebrow } from "./ui";

export function Industries() {
  const [active, setActive] = useState<string | null>(industries[0].id);

  const half = Math.ceil(industries.length / 2);
  return (
    <section id="industries" className="industries" aria-labelledby="industries-title">
      <div className="wrap">
        <div className="industries-intro">
          <Eyebrow>Industries</Eyebrow>
          <h2 id="industries-title">Every site has a different <em>weak point</em></h2>
          <p>Open your sector to see what usually goes wrong, what a typical plan includes and what to settle early.</p>
        </div>
        {[industries.slice(0, half), industries.slice(half)].map((column, c) => (
          <ul key={c}>
            {column.map((item) => {
              const on = item.id === active;
              return (
                <li key={item.id} data-on={on}>
                  <button type="button" aria-expanded={on} aria-controls={`industry-${item.id}`} onClick={() => setActive(on ? null : item.id)}>
                    <span className="round"><Icon name={item.icon} /></span>{item.name}
                    <svg className="plus" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 7h12M7 1v12" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                  </button>
                  <div className="detail" id={`industry-${item.id}`} hidden={!on}>
                    <p>{item.challenge}</p>
                    <dl>
                      <div><dt>A typical plan</dt><dd>{item.plan}</dd></div>
                      <div><dt>To settle early</dt><dd>{item.consider}</dd></div>
                    </dl>
                    <a className="go" href={to(industryPath(item.id))}><span>Read more<span className="sr"> about {item.name}</span></span><Arrow /></a>
                  </div>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
