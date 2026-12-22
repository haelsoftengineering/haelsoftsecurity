"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import { asset, to } from "@/lib/config";
import { solutions } from "@/lib/content";
import { solutionPath } from "@/lib/routes";
import { Icon } from "./icons";
import { Ribbons } from "./ribbons";
import { Arrow, EnquireLink, Eyebrow } from "./ui";

export function Solutions() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = solutions[active];

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    const next = event.key === "Home" ? 0 : event.key === "End" ? solutions.length - 1 : step ? (active + step + solutions.length) % solutions.length : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="solutions" className="solutions" aria-labelledby="solutions-title">
      <Ribbons tone="dark" />
      <div className="wrap">
        <div className="head">
          <div>
            <Eyebrow>Solutions</Eyebrow>
            <h2 id="solutions-title">Start with the risk, <em>then choose the equipment</em></h2>
          </div>
          <p>Most projects combine two or three of these. Each has its own page, and the model below shows where it works on a site.</p>
        </div>
        <ul className="solution-cards">
          {solutions.map((s) => (
            <li key={s.id}>
              <span className="badge"><Icon name={s.icon} /></span>
              <h3>{s.name}</h3>
              <p>{s.outcome}</p>
              <a className="go" href={to(solutionPath(s.id))}><span>Explore<span className="sr"> {s.name}</span></span><Arrow /></a>
            </li>
          ))}
          <li className="unsure">
            <h3>Not sure what you need?</h3>
            <p>An engineer can look at the site first and tell you.</p>
            <EnquireLink className="go" context={{ type: "survey", source: "Solutions: not sure" }}>Book a site assessment <Arrow /></EnquireLink>
          </li>
        </ul>
        <div className="explorer" id="explorer">
          <div className="tabs" role="tablist" aria-label="Solutions" onKeyDown={onKeyDown}>
            {solutions.map((s, i) => (
              <button key={s.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`tab-${s.id}`} aria-selected={i === active} aria-controls="solution-panel" tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}>
                {s.name}
              </button>
            ))}
          </div>
          <div className="stage">
            {solutions.map((s, i) => (
              <img key={s.id} src={asset(`/images/site-${s.id}.webp`)} width={1600} height={1000} loading="lazy" decoding="async" data-on={i === active} alt={i === active ? `Model of an office and warehouse site. ${s.shows}` : ""} aria-hidden={i !== active} />
            ))}
          </div>
          <div className="panel" role="tabpanel" id="solution-panel" aria-labelledby={`tab-${current.id}`} tabIndex={0}>
            <div>
              <h3>{current.outcome}</h3>
              <p>{current.shows}</p>
            </div>
            <dl>
              <div><dt>Typical equipment</dt><dd>{current.uses}</dd></div>
              <div><dt>What we check on site</dt><dd>{current.checks}</dd></div>
            </dl>
            <EnquireLink className="button dark" context={{ type: "survey", solution: current.formOption, description: `Interested in: ${current.name}. `, source: `Solution: ${current.name}` }}>
              Book a site assessment <Arrow />
            </EnquireLink>
          </div>
        </div>
        <p className="small-note">Illustrative model. A real coverage plan follows a site assessment.</p>
      </div>
    </section>
  );
}
