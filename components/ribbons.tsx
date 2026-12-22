"use client";
import { useEffect, useRef } from "react";
import { useMotion } from "@/lib/motion";

/** Sheets of fine lines that open and close like a camera's field of view. They bend away from the pointer. */
type Sheet = { y: number; sway: number; open: number; turns: number; speed: number; start: number; lines: number; colours: string[] };

const sheets: Record<"light" | "dark", Sheet[]> = {
  light: [
    { y: .40, sway: .17, open: .15, turns: 1.25, speed: .16, start: .4, lines: 40, colours: ["215 0 15 / .05", "215 0 15 / .42", "215 0 15 / .20", "215 0 15 / .46"] },
    { y: .62, sway: .13, open: .17, turns: 1.05, speed: -.12, start: 2.5, lines: 40, colours: ["40 40 46 / .04", "40 40 46 / .20", "40 40 46 / .30", "40 40 46 / .08"] },
    { y: .52, sway: .20, open: .10, turns: 1.6, speed: .09, start: 4.4, lines: 26, colours: ["255 120 120 / 0", "255 110 110 / .24", "255 90 90 / .38", "255 120 120 / .2"] },
  ],
  dark: [
    { y: .36, sway: .18, open: .17, turns: 1.2, speed: .14, start: 1.1, lines: 40, colours: ["255 40 50 / .06", "255 40 50 / .50", "255 40 50 / .16", "255 60 66 / .44"] },
    { y: .58, sway: .15, open: .14, turns: 1.45, speed: -.11, start: 3.6, lines: 34, colours: ["255 255 255 / .02", "255 255 255 / .16", "255 255 255 / .24", "255 255 255 / .05"] },
  ],
};

export function Ribbons({ tone }: { tone: "light" | "dark" }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const playing = useMotion();
  const time = useRef(0);

  useEffect(() => {
    const node = canvas.current, c = node?.getContext("2d");
    if (!node || !c) return;
    const area = node.parentElement!;
    let width = 0, height = 0, frame = 0, before = 0, visible = false, fills: CanvasGradient[] = [];
    let pull = 0, aim = 0, px = 0, py = 0, tx = 0, ty = 0;

    function draw() {
      const t = time.current;
      c!.clearRect(0, 0, width, height);
      c!.lineWidth = 1;
      const step = Math.max(14, width / 90);
      sheets[tone].forEach((s, k) => {
        c!.strokeStyle = fills[k];
        for (let j = 0; j < s.lines; j++) {
          const side = (j / (s.lines - 1)) * 2 - 1;
          c!.beginPath();
          for (let x = -step; x <= width + step; x += step) {
            const u = x / width;
            const middle = s.y + s.sway * Math.sin(u * 3.1 + t * s.speed + s.start) + .035 * Math.sin(u * 7 - t * s.speed * 1.7);
            const open = s.open * Math.sin(u * Math.PI * s.turns + t * s.speed * 1.3 + s.start * 1.9);
            let y = (middle + side * open) * height;
            if (pull > .01) {
              const near = Math.exp(-(((x - px) / 190) ** 2) - ((y - py) / 170) ** 2);
              y += (y - py) * near * pull * .55;
            }
            c!.lineTo(x, y);
          }
          c!.stroke();
        }
      });
    }
    function resize() {
      const box = area.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 1.5);
      width = box.width; height = Math.min(box.height, 1100);
      node!.style.height = `${height}px`;
      node!.width = width * ratio; node!.height = height * ratio;
      c!.setTransform(ratio, 0, 0, ratio, 0, 0);
      fills = sheets[tone].map((s) => {
        const fill = c!.createLinearGradient(0, 0, width, 0);
        s.colours.forEach((colour, i) => fill.addColorStop(i / (s.colours.length - 1), `rgb(${colour})`));
        return fill;
      });
      draw();
    }
    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      if (now - before < 30) return; // about 30 frames a second is smooth at this pace
      time.current += Math.min(now - before, 60) / 1000;
      before = now;
      pull += (aim - pull) * .08; px += (tx - px) * .12; py += (ty - py) * .12;
      draw();
    }
    const run = () => {
      cancelAnimationFrame(frame);
      if (playing && visible) { before = performance.now(); frame = requestAnimationFrame(tick); }
    };
    const move = (event: PointerEvent) => {
      const box = node.getBoundingClientRect();
      tx = event.clientX - box.left; ty = event.clientY - box.top;
      if (!aim) { px = tx; py = ty; }
      aim = 1;
    };
    const leave = () => { aim = 0; };
    const size = new ResizeObserver(resize);
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
    size.observe(area); watch.observe(node);
    area.addEventListener("pointermove", move, { passive: true });
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame); size.disconnect(); watch.disconnect();
      area.removeEventListener("pointermove", move); area.removeEventListener("pointerleave", leave);
    };
  }, [tone, playing]);

  return <canvas ref={canvas} className="ribbons" aria-hidden="true" />;
}
