"use client";
import { useState, type ReactNode } from "react";
import { brandOf, models as all, type Shape } from "@/lib/models";
import { ModelCard } from "./cards";
import { EnquireLink } from "./ui";

const filters = ["All", "Bullet", "Turret", "Dome", "Pan and tilt"] as const satisfies readonly (Shape | "All")[];

const models = all.filter((m) => m.family === "video-surveillance" && brandOf(m) === "Hikvision");

export function Models({ heading }: { heading: ReactNode }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const shown = models.filter((m) => filter === "All" || m.shape === filter);

  return (
    <div id="models" className="models">
      <div className="models-head">
        <div>{heading}</div>
        <div className="chips" role="group" aria-label="Filter by camera shape">
          {filters.map((f) => <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}
        </div>
      </div>
      <p className="sr" role="status">{shown.length} camera models shown</p>
      <ul>
        {shown.map((m) => <ModelCard key={m.image} model={m} />)}
        <li className="ask">
          <h3>Have another model in mind?</h3>
          <p>Send us its number, and we will check whether it suits your site.</p>
          <div className="card-actions"><EnquireLink className="button small" context={{ type: "quote", source: "Models: other" }}>Ask about a model</EnquireLink></div>
        </li>
      </ul>
    </div>
  );
}
