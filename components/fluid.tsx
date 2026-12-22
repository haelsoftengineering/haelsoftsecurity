"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/lib/motion";

/**
 * Liquid red light that runs across the ground of the 3D site and passes behind its buildings.
 * The camera values and ground masks come from imagery-source/ground-mask.py, so the liquid sits in the same perspective as the render.
 */
type Scene = { width: number; height: number; eye: number[]; corner: number[]; across: number[]; up: number[]; mask: () => Promise<string> };

const scene: Scene = { width: 1280, height: 720, eye: [34, -66, 34], corner: [-1.20711, 0.851198, -0.848883], across: [0.878935, 0.476942, 0], up: [-0.110029, 0.202767, 0.513016], mask: () => import("@/lib/fluid-masks").then((file) => file.wide) };

const TRAIL = 6;

const vertex = `attribute vec2 a; varying vec2 v; void main() { v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

const fragment = `#extension GL_OES_standard_derivatives : require
precision highp float;
varying vec2 v;
uniform sampler2D mask;
uniform vec3 eye, corner, across, up;
uniform float time;
uniform vec4 trail[${TRAIL}]; // ground x, y, push x, push y
uniform float strength[${TRAIL}];

// Height of the liquid: repeated folding gives long, silky currents.
float liquid(vec2 p) {
  p *= .115;
  for (float i = 1.; i < 6.; i++) {
    p.x += .72 / i * cos(i * 1.45 * p.y + time * .34 + i * 1.7);
    p.y += .72 / i * cos(i * 1.45 * p.x - time * .27 + i * .9);
  }
  return .5 + .5 * sin(p.x * 1.3 + p.y * 1.7);
}

void main() {
  float ground = texture2D(mask, vec2(v.x, 1. - v.y)).r;
  vec3 ray = corner + across * v.x + up * v.y;
  if (ground < .02 || ray.z > -.001) { gl_FragColor = vec4(0.); return; }
  vec2 p = eye.xy - ray.xy * eye.z / ray.z;
  float far = length(p - vec2(0., -2.));

  // The pointer drags the liquid and raises a swell behind it.
  float swell = 0.;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec2 d = p - trail[i].xy;
    float near = exp(-dot(d, d) * .035) * strength[i];
    p -= trail[i].zw * near;
    swell += near;
  }

  float h = liquid(p), e = .22;
  vec2 slope = vec2(liquid(p + vec2(e, 0.)) - h, liquid(p + vec2(0., e)) - h) / e;
  vec3 normal = normalize(vec3(-slope * 2.6, 1.));
  float body = smoothstep(.30, .95, h + swell * .14);
  float gloss = pow(max(dot(normal, normalize(vec3(.42, .5, .76))), 0.), 22.) * body;

  // Fine strands along the current make it read as moving light. They fade out before they get too small to draw.
  float strand = pow(.5 + .5 * cos(h * 58.), 5.) * (1. - smoothstep(.7, 2.2, fwidth(h * 58.))) * smoothstep(.12, .5, h);

  vec3 deep = vec3(.34, 0., .03), red = vec3(.843, 0., .059), bright = vec3(1., .36, .34);
  vec3 colour = mix(deep, red, smoothstep(.05, .7, body + strand * .6)) + (bright - red) * clamp(gloss * .6 + strand * body * .55, 0., 1.);
  float alpha = clamp(body * .5 + strand * .55 + gloss * .2, 0., .95);

  alpha *= ground * (1. - smoothstep(26., 62., far));
  gl_FragColor = vec4(colour * alpha, alpha);
}`;

function start(canvas: HTMLCanvasElement, scene: Scene, mask: HTMLImageElement, area: HTMLElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl?.getExtension("OES_standard_derivatives")) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
  for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  const at = (name: string) => gl.getUniformLocation(program, name);
  for (const name of ["eye", "corner", "across", "up"] as const) gl.uniform3fv(at(name), scene[name]);
  const uTime = at("time"), uTrail = at("trail"), uStrength = at("strength");

  const trail = new Float32Array(TRAIL * 4), strength = new Float32Array(TRAIL);
  let next = 0, last: [number, number] | null = null;
  function move(event: PointerEvent) {
    // The canvas is cropped like the photo under it (object-fit: cover), so undo that crop first.
    const box = canvas.getBoundingClientRect(), scale = Math.max(box.width / scene.width, box.height / scene.height);
    const [px, py] = getComputedStyle(canvas).objectPosition.split(" ").map((part) => parseFloat(part) / 100);
    const x = (event.clientX - box.left - (box.width - scene.width * scale) * px) / (scene.width * scale);
    const y = 1 - (event.clientY - box.top - (box.height - scene.height * scale) * py) / (scene.height * scale);
    const ray = [0, 1, 2].map((i) => scene.corner[i] + scene.across[i] * x + scene.up[i] * y);
    if (ray[2] > -.05) return;
    const point: [number, number] = [scene.eye[0] - ray[0] * scene.eye[2] / ray[2], scene.eye[1] - ray[1] * scene.eye[2] / ray[2]];
    if (last) {
      const dx = point[0] - last[0], dy = point[1] - last[1], length = Math.hypot(dx, dy);
      if (length < 1.6) return;
      const push = Math.min(length, 4) / length;
      trail.set([...point, dx * push, dy * push], next * 4);
      strength[next] = 1;
      next = (next + 1) % TRAIL;
    }
    last = point;
  }
  area.addEventListener("pointermove", move, { passive: true });

  let size = 1, frame = 0, time = 14, before = 0, slow = 0;
  function resize() {
    canvas.width = Math.round(scene.width * size); canvas.height = Math.round(scene.height * size);
    gl!.viewport(0, 0, canvas.width, canvas.height);
  }
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const gap = before ? now - before : 16;
    before = now;
    if (gap < 200) slow = slow * .95 + gap * .05;
    if (slow > 30 && size > .55) { size *= .75; slow = 16; resize(); } // fewer pixels on slower devices
    const step = Math.min(gap, 50) / 1000;
    time += step;
    for (let i = 0; i < TRAIL; i++) strength[i] *= Math.exp(-step * 1.3);
    gl!.uniform1f(uTime, time); gl!.uniform4fv(uTrail, trail); gl!.uniform1fv(uStrength, strength);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }
  resize();
  return {
    play() { if (!frame) { before = 0; frame = requestAnimationFrame(draw); } },
    pause() { cancelAnimationFrame(frame); frame = 0; },
    stop() { cancelAnimationFrame(frame); area.removeEventListener("pointermove", move); },
  };
}

export function Fluid() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof start>>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const playing = useMotion();

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    let gone = false;
    const mask = new Image();
    scene.mask().then(async (source) => {
      mask.src = source;
      await mask.decode();
      if (gone) return;
      engine.current = start(node, scene, mask, node.parentElement!);
      setReady(Boolean(engine.current));
    }).catch(() => {}); // the still picture stays in place
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    watch.observe(node);
    const lost = () => { engine.current?.stop(); engine.current = null; setReady(false); };
    node.addEventListener("webglcontextlost", lost);
    return () => { gone = true; watch.disconnect(); node.removeEventListener("webglcontextlost", lost); engine.current?.stop(); engine.current = null; setReady(false); };
  }, []);

  useEffect(() => {
    if (ready && playing && visible) engine.current?.play(); else engine.current?.pause();
  }, [ready, playing, visible]);

  return <canvas ref={canvas} className="fluid" data-on={ready || undefined} aria-hidden="true" />;
}
