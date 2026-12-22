"use client";
import { useState } from "react";
import { to } from "@/lib/config";
import { families } from "@/lib/content";
import { familyPath } from "@/lib/routes";
import { Icon } from "./icons";
import { Arrow, Mark } from "./ui";

const point = (angle: number, radius: number) => [260 + Math.sin(angle) * radius, 260 - Math.cos(angle) * radius];
const at = (i: number) => (i / families.length) * Math.PI * 2;

/** Product families around the brand mark. The field of view swings to the family being looked at. */
export function Ecosystem() {
  const [active, setActive] = useState(0);
  const [left, right] = [point(-.36, 196), point(.36, 196)];

  return (
    <div id="families" className="ecosystem">
      <div className="orbit" aria-hidden="true">
        <svg viewBox="0 0 520 520">
          <defs>
            <radialGradient id="field" gradientUnits="userSpaceOnUse" cx="260" cy="260" r="200"><stop offset=".25" stopColor="#d7000f" /><stop offset="1" stopColor="#d7000f" stopOpacity=".12" /></radialGradient>
          </defs>
          <circle cx="260" cy="260" r="196" className="ring" />
          <circle cx="260" cy="260" r="128" className="ring dashed" />
          <path className="beam" d={`M260 260 L${left[0]} ${left[1]} A196 196 0 0 1 ${right[0]} ${right[1]}Z`} fill="url(#field)" style={{ transform: `rotate(${at(active)}rad)` }} />
        </svg>
        <span className="hub"><Mark /></span>
        {families.map((f, i) => {
          const [x, y] = point(at(i), 196);
          return <span key={f.name} className="node" data-on={i === active} style={{ left: `${x / 5.2}%`, top: `${y / 5.2}%` }}>{f.short}</span>;
        })}
      </div>
      <ul className="tiles">
        {families.map((f, i) => (
          <li key={f.name} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
            <a href={to(familyPath(f.name))}>
              <span className="badge"><Icon name={f.icon} /></span>
              <span><b>{f.name}</b><small>{f.items}</small></span>
              <Arrow />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
