"use client";

import { useEffect, useRef } from "react";
import { playScramble } from "./wording-motion";

export const clampProgress = (value: number) => Math.max(0, Math.min(1, value));

export function span(progress: number, start: number, end: number) {
  return clampProgress((progress - start) / (end - start));
}

export function blend(progress: number, start: number, end: number) {
  const t = span(progress, start, end);
  return t * t * (3 - 2 * t);
}

export function between(from: number, to: number, progress: number) {
  return from + (to - from) * progress;
}

export function useScrollSequence(prepare: (stage: HTMLElement) => (progress: number) => void) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runway = root.current!;
    const viewport = stage.current!;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let draw: ((progress: number) => void) | undefined;
    let raf = 0;
    let active = false;
    let last = -1;
    let needsMeasure = true;
    let header = 0;
    let distance = 1;

    function render() {
      raf = 0;
      if (!active) return;
      if (needsMeasure) {
        needsMeasure = false;
        header = parseFloat(getComputedStyle(viewport).top) || 0;
        distance = Math.max(1, runway.offsetHeight - viewport.offsetHeight);
        last = -1;
      }
      const progress = clampProgress((header - runway.getBoundingClientRect().top) / distance);
      if (progress === last) return;
      last = progress;
      (draw ??= prepare(viewport))(progress);
    }

    function schedule() {
      if (active && !raf) raf = requestAnimationFrame(render);
    }

    function resize() {
      active = !preference.matches && window.innerHeight >= 470;
      runway.toggleAttribute("data-scroll", active);
      needsMeasure = true;
      schedule();
    }

    const sizes = new ResizeObserver(resize);
    sizes.observe(runway);
    sizes.observe(viewport);
    preference.addEventListener("change", resize);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    resize();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      sizes.disconnect();
      preference.removeEventListener("change", resize);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", schedule);
    };
  }, [prepare]);

  return { root, stage };
}

export function collectCaptions(stage: HTMLElement, anchors: readonly number[]) {
  const captions = Array.from(stage.querySelectorAll<HTMLElement>("[data-caption]"));
  const body = captions.map((caption) => caption.querySelector<HTMLElement>("[data-scramble]"));
  let active = -1;
  let stopScramble: (() => void) | undefined;

  return (progress: number) => {
    const entry = anchors.findLastIndex((anchor) => progress >= anchor);
    const selected = Math.max(0, entry);
    if (selected === active) return;
    active = selected;
    stopScramble?.();
    const bounds = stage.getBoundingClientRect();
    const visible = bounds.bottom > 0 && bounds.top < innerHeight;
    captions.forEach((caption, index) => {
      const shown = index === active;
      caption.style.opacity = shown ? "1" : "0";
      caption.style.visibility = shown ? "visible" : "hidden";
      caption.toggleAttribute("data-caption-enter", shown && visible);
    });
    const text = body[active];
    stopScramble = visible && text ? playScramble(text) : undefined;
  };
}
