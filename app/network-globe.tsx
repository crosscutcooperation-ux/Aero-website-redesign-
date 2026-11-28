"use client";

import { useEffect, useRef } from "react";
import land from "./land-points.json";

const rad = Math.PI / 180;
type Vector = [number, number, number];
function world(lon: number, lat: number): Vector {
  return [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)];
}
const points = land.map(([lon, lat]) => world(lon, lat));
const graticule = [
  ...Array.from({ length: 7 }, (_, i) => Array.from({ length: 73 }, (_, j) => world(j * 5, (i - 3) * 22))),
  ...Array.from({ length: 10 }, (_, i) => Array.from({ length: 37 }, (_, j) => world(i * 36, j * 5 - 90))),
];
const hub = world(73, 19);
const destinations = [world(0, 51), world(28, -26), world(103, 1), world(140, 36)];
const routes = destinations.map((destination) => {
  const theta = Math.acos(hub[0] * destination[0] + hub[1] * destination[1] + hub[2] * destination[2]);
  const divisor = Math.sin(theta);
  return Array.from({ length: 76 }, (_, i) => {
    const p = i / 75;
    const altitude = 1 + Math.sin(p * Math.PI) * .18;
    const a = Math.sin((1 - p) * theta) / divisor;
    const b = Math.sin(p * theta) / divisor;
    return hub.map((axis, i) => (axis * a + destination[i] * b) * altitude) as Vector;
  });
});

export function NetworkGlobe({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const surface = canvas.current!;
    const pen = surface.getContext("2d");
    if (!pen) return;
    const ctx = pen;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let raf = 0;
    let previous = 0;

    function frame(now: number) {
      raf = 0;
      if (!width || !height) return;
      if (previous && active && !reduced.matches) elapsed.current += Math.min(now - previous, 50) / 1000;
      previous = now;
      const time = elapsed.current;
      const rotation = (50 + Math.sin(time * .21) * 26) * rad;
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);
      const tilt = .18;
      const portrait = width / height < 1.06;
      const zoom = Number(surface.dataset.zoom ?? 0);
      const globeRadius = Math.min(width * .465, height * .444);
      const radius = globeRadius * (1 + zoom * 2.65);
      const cx = width * (portrait ? .5 : .46 - zoom * .037);
      const cy = height * (portrait ? .44 - zoom * .045 : .51 - zoom * .038);
      function project([x, y, z]: Vector) {
        const depth = x * sin + z * cos;
        return [cx + (x * cos - z * sin) * radius, cy - (y * Math.cos(tilt) - depth * Math.sin(tilt)) * radius, depth * Math.cos(tilt) + y * Math.sin(tilt)];
      }

      ctx.clearRect(0, 0, width, height);
      const atmosphere = ctx.createRadialGradient(cx - radius * .34, cy - radius * .42, 5, cx, cy, radius);
      atmosphere.addColorStop(0, "#152d51");
      atmosphere.addColorStop(.8, "#111f35");
      atmosphere.addColorStop(1, "#0a101c");
      ctx.fillStyle = atmosphere;
      ctx.strokeStyle = "#6395e890";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      function stroke(path: Vector[]) {
        let drawing = false;
        ctx.beginPath();
        for (const point of path) {
          const [x, y, depth] = project(point);
          if (depth < 0) {
            drawing = false;
          } else if (drawing) {
            ctx.lineTo(x, y);
          } else {
            ctx.moveTo(x, y);
            drawing = true;
          }
        }
        ctx.stroke();
      }

      ctx.lineWidth = .65;
      ctx.strokeStyle = "#6497e648";
      graticule.forEach(stroke);
      ctx.fillStyle = "#9cc5ff";
      for (const point of points) {
        const [x, y, depth] = project(point);
        if (depth < .06) continue;
        ctx.globalAlpha = .19 + depth * .63;
        const size = Math.max(.72, globeRadius / 189) * (.58 + depth * .5) * (1 + zoom * 1.02);
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.15;
      routes.forEach((route, i) => {
        ctx.strokeStyle = "#2169fae0";
        stroke(route);
        const phase = (time * .46 + i * .27) % 1;
        const marker = Math.floor(phase * (route.length - 1));
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#b6d6ff";
        stroke(route.slice(Math.max(0, marker - 7), marker + 1));
        ctx.lineWidth = 1.15;
      });
      for (const point of [hub, ...destinations]) {
        const [x, y, depth] = project(point);
        if (depth < .09) continue;
        ctx.fillStyle = "#b6d6ff";
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (active && !reduced.matches && !document.hidden) raf = requestAnimationFrame(frame);
    }

    function repaint() {
      if (raf) cancelAnimationFrame(raf);
      previous = 0;
      if (!document.hidden) raf = requestAnimationFrame(frame);
    }

    const observer = new ResizeObserver(([entry]) => {
      const dpi = Math.min(devicePixelRatio || 1, 1.65);
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      surface.width = Math.floor(width * dpi);
      surface.height = Math.floor(height * dpi);
      ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
      repaint();
    });
    observer.observe(surface);
    reduced.addEventListener("change", repaint);
    document.addEventListener("visibilitychange", repaint);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      reduced.removeEventListener("change", repaint);
      document.removeEventListener("visibilitychange", repaint);
    };
  }, [active]);

  return <canvas className="network-globe" ref={canvas} aria-hidden="true" />;
}
