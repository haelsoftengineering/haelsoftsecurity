"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import { storageTB } from "@/lib/storage";
import { Arrow, EnquireLink } from "./ui";

const controls = [
  { id: "cameras", label: "Cameras", min: 1, max: 128, unit: "" },
  { id: "days", label: "Days to keep", min: 1, max: 180, unit: "" },
  { id: "hours", label: "Recording per day", min: 1, max: 24, unit: " h" },
  { id: "mbps", label: "Average bitrate per camera", min: 1, max: 16, unit: " Mbps" },
] as const;

export function StorageEstimator() {
  const [v, setV] = useState({ cameras: 16, days: 30, hours: 24, mbps: 4 });
  const tb = storageTB(v.cameras, v.mbps, v.hours, v.days);
  const shown = tb < 10 ? tb.toFixed(1) : Math.round(tb).toString();

  return (
    <div className="estimator">
      <h3>How much storage will you need?</h3>
      <div className="sliders">
        {controls.map((c) => (
          <div key={c.id}>
            <label htmlFor={`est-${c.id}`}>{c.label}</label>
            <output htmlFor={`est-${c.id}`}>{v[c.id]}{c.unit}</output>
            <input id={`est-${c.id}`} type="range" min={c.min} max={c.max} value={v[c.id]} aria-valuetext={`${v[c.id]}${c.unit}`} style={{ "--fill": `${((v[c.id] - c.min) / (c.max - c.min)) * 100}%` } as CSSProperties} onChange={(e) => setV({ ...v, [c.id]: Number(e.target.value) })} />
          </div>
        ))}
      </div>
      <p className="result" aria-live="polite"><b>{shown} TB</b> of recording</p>
      <p className="small-note">For planning only. Real bitrate depends on the camera, resolution, compression and how busy the scene is. RAID and spare capacity are extra.</p>
      <EnquireLink className="button" context={{ type: "quote", solution: "CCTV", description: `Storage estimate: ${v.cameras} cameras, ${v.days} days, ${v.hours} hours a day at ${v.mbps} Mbps, about ${shown} TB. `, source: "Storage estimator" }}>
        Send this with a quote request <Arrow />
      </EnquireLink>
    </div>
  );
}
