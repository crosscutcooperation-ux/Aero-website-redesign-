"use client";

import { AppWindow, Handshake, Rocket } from "lucide-react";
import { principles } from "./content";
import { between, blend, collectCaptions, useScrollSequence } from "./scroll-sequence";
import { ScrambleText } from "./wording-motion";

type Stroke = { d: string; x: number; y: number; scale: number; alpha: number };
type Point = [number, number];
type Trace = { points: Point[]; alpha: number };

function place(paths: string[], x: number, y: number, scale: number, alpha = 1): Stroke[] {
  return paths.map((d) => ({ d, x, y, scale, alpha }));
}

const browser = [
  "M4 4.5H20A2 2 0 0 1 22 6.5V17.5A2 2 0 0 1 20 19.5H4A2 2 0 0 1 2 17.5V6.5A2 2 0 0 1 4 4.5Z",
  "M2 8.5H22",
  "M5 11h6v4H5Z",
  "M14 11.5h5",
  "M14 14h4",
  "M5 17h13",
];

// Rocket and handshake outlines are based on the existing Lucide icon set.
const rocket = [
  "M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z",
  "M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05",
  "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",
  "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09",
  "M17 6.7a1.65 1.65 0 1 1-3.3 0 1.65 1.65 0 0 1 3.3 0",
  "M8 18.5 5 21.5",
];

const handshake = [
  "m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4",
  "M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3",
  "m21 3 1 11h-2",
  "m11 17 2 2a1 1 0 1 0 3-3",
  "M3 4h8",
];

const frames: Stroke[][] = [
  place(browser, 29, 6, 1.6),
  place(rocket, 29, 5, 1.65),
  [...place(rocket, 35, 4, 1.25), ...place(rocket, 16, 16, .86, .72), ...place(rocket, 58, 13, .90, .72)],
  place(handshake, 27, 5, 1.75),
];
const transitionStarts = [.15, .45, .735];
const transitionEnds = [.29, .60, .89];
const traceCount = frames[2].length;
const samples = 56;

function prepareEvolution(stage: HTMLElement) {
  const svg = stage.querySelector<SVGSVGElement>(".evolution-shape")!;
  const probe = svg.querySelector<SVGPathElement>("defs path")!;
  const tracks = Array.from(svg.querySelectorAll<SVGPathElement>(".evolution-stroke"));
  const captions = collectCaptions(stage, [0, .235, .53, .82]);
  const traces = frames.map((frame) => frame.map(({ d, x, y, scale, alpha }) => {
    probe.setAttribute("d", d);
    const length = probe.getTotalLength();
    const points = Array.from({ length: samples }, (_, index): Point => {
      const point = probe.getPointAtLength(length * index / (samples - 1));
      return [point.x * scale + x, point.y * scale + y];
    });
    return { points, alpha };
  }));
  const empty: Trace = { points: Array.from({ length: samples }, () => [48, 25]), alpha: 0 };

  return (progress: number) => {
    let start = 0;
    while (start < transitionEnds.length && progress >= transitionEnds[start]) start++;
    const end = Math.min(start + 1, traces.length - 1);
    const mix = start === end ? 0 : blend(progress, transitionStarts[start], transitionEnds[start]);

    tracks.forEach((track, index) => {
      const from = traces[start][index] ?? empty;
      const to = traces[end][index] ?? empty;
      const opacity = between(from.alpha, to.alpha, mix);
      track.style.opacity = opacity.toFixed(4);
      if (opacity < .002) return;
      track.setAttribute("d", from.points.map(([x, y], sample) => {
        const [tx, ty] = to.points[sample];
        return (sample ? "L" : "M") + between(x, tx, mix).toFixed(2) + " " + between(y, ty, mix).toFixed(2);
      }).join(" "));
    });
    captions(progress);
  };
}

const staticIcons = [AppWindow, Rocket, Rocket, Handshake];

export function WhyAeroTrail() {
  const { root, stage } = useScrollSequence(prepareEvolution);
  return (
    <div className="evolution-runway scroll-sequence" ref={root}>
      <div className="evolution-stage sequence-stage" ref={stage} aria-hidden="true">
        <svg className="evolution-shape" viewBox="0 0 96 53" fill="none" stroke="var(--accent-ink)" strokeWidth=".55" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            <path d="M0 0 1 1" />
          </defs>
          {Array.from({ length: traceCount }, (_, index) => <path className="evolution-stroke" key={index} />)}
        </svg>
        <div className="evolution-captions">
          {principles.map(({ title, description }) => <div key={title} data-caption><p>{title}</p><p><ScrambleText text={description} controlled /></p></div>)}
        </div>
      </div>
      <ul className="sequence-fallback evolution-fallback">
        {principles.map(({ title, description }, index) => {
          const Icon = staticIcons[index];
          return <li key={title}><Icon size={36} strokeWidth={1.25} aria-hidden="true" /><h3>{title}</h3><p>{description}</p></li>;
        })}
      </ul>
    </div>
  );
}
