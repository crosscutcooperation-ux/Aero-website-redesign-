"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { number, solutions } from "./content";

const reducedMotion = "(prefers-reduced-motion: reduce)";

function useVisibility<T extends HTMLElement>(threshold = .15) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= threshold), { threshold });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

export function SolutionExplorer() {
  const { ref, visible } = useVisibility<HTMLDivElement>(.18);
  const [selected, setSelected] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const solution = solutions[selected];

  useEffect(() => {
    const preference = window.matchMedia(reducedMotion);
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!auto || !visible || reduced || hovering || focused) return;
    let timer: number | undefined;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => setSelected((index) => (index + 1) % solutions.length), 4600);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [selected, auto, visible, reduced, hovering, focused]);

  return (
    <div className="solutions-explorer" ref={ref}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      onPointerLeave={() => setHovering(false)}>
      <div className="solution-options" role="group" aria-label="Products we build">
        {solutions.map(({ title }, index) => (
          <button key={title} type="button" aria-pressed={selected === index} aria-controls="solution-preview"
            onPointerEnter={(event) => { if (event.pointerType !== "touch") { setHovering(true); setSelected(index); } }}
            onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setSelected(index); }}
            onClick={() => setSelected(index)}>
            <span className="mono">{number(index)}</span><span>{title}</span>
          </button>
        ))}
      </div>
      <div className="solution-preview" id="solution-preview" onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovering(true); }}>
        <div className="screen-top">
          <span className="mono">{number(selected)} / {number(solutions.length - 1)}</span>
          {!reduced && <button className="preview-toggle" type="button" onClick={() => setAuto(!auto)}>{auto ? "Pause rotation" : "Resume rotation"}</button>}
        </div>
        <div className="solution-visual"><div className="solution-visual-inner" key={selected}>
          <Image src={"/media/solution-" + solution.image + ".webp"} alt={solution.alt} fill sizes="(max-width: 700px) 90vw, 55vw" />
        </div></div>
        <div className="screen-copy">
          <div aria-live={focused ? "polite" : "off"}><h3>{solution.title}</h3><p>{solution.description}</p></div>
          <a href="#contact" className="text-link">Talk about your project</a>
        </div>
      </div>
    </div>
  );
}
