"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { projects } from "./content";
import type { createPortalScene } from "./portal-scene";

const unit = (value: number) => Math.min(1, Math.max(0, value));
const reducedMotion = "(prefers-reduced-motion: reduce)";

export function PortalHero({ children }: { children: ReactNode }) {
  const runway = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const play = useRef(true);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const section = runway.current!;
    const stage = viewport.current!;
    const surface = canvas.current!;
    const preference = window.matchMedia(reducedMotion);
    let model: ReturnType<typeof createPortalScene> | undefined;
    let pending = false;
    let disposed = false;
    let failed = false;
    let onScreen = true;
    let raf = 0;
    let time = 0;
    let previousTime = 0;
    let previousPhase = -1;
    let sizeDirty = true;
    let positionDirty = true;
    let wasDrawn = false;
    let position = 0;

    function requestFrame() {
      if (!raf && onScreen && model && !preference.matches && !failed && !document.hidden) raf = requestAnimationFrame(draw);
    }

    function resetClock() {
      previousTime = 0;
      requestFrame();
    }
    redraw.current = resetClock;

    function draw(now: number) {
      raf = 0;
      if (!model || failed || preference.matches || !onScreen || document.hidden) return;
      if (positionDirty) {
        positionDirty = false;
        const top = parseFloat(getComputedStyle(stage).top) || 0;
        position = unit((top - section.getBoundingClientRect().top) / Math.max(1, section.offsetHeight - stage.clientHeight));
        stage.style.setProperty("--hero-progress", String(position));
      }
      if (sizeDirty) {
        sizeDirty = false;
        model.size(stage.clientWidth, stage.clientHeight);
      }
      const phase = position < .16 ? 0 : position < .55 ? 1 : 2;
      if (phase !== previousPhase) {
        previousPhase = phase;
        stage.dataset.phase = String(phase);
        for (const panel of stage.querySelectorAll<HTMLElement>("[data-hero-panel]")) {
          panel.inert = Number(panel.dataset.heroPanel) !== phase;
        }
      }
      if (play.current && previousTime) time += Math.min(50, now - previousTime) / 1000;
      previousTime = play.current ? now : 0;
      model.frame(position, time);
      if (!wasDrawn) {
        wasDrawn = true;
        section.dataset.portal = "rendered";
      }
      if (play.current) requestFrame();
    }

    async function initialize() {
      if (model || pending || disposed || failed || preference.matches) return;
      pending = true;
      try {
        const [{ createPortalScene }] = await Promise.all([
          import("./portal-scene"),
          document.fonts.load('600 104px "Space Grotesk"').catch(() => []),
        ]);
        if (disposed || preference.matches) return;
        model = createPortalScene(surface, window.innerWidth < 760);
        section.dataset.portal = "ready";
        requestFrame();
      } catch {
        failed = true;
        section.dataset.portal = "fallback";
      } finally {
        pending = false;
      }
    }

    function syncPreference() {
      if (preference.matches) {
        section.dataset.portal = "reduced";
        stage.dataset.phase = "0";
        const opening = stage.querySelector<HTMLElement>("[data-hero-panel='0']");
        if (opening) opening.inert = false;
        previousPhase = -1;
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (model && !failed) {
        section.dataset.portal = "ready";
        wasDrawn = false;
        scroll();
        resetClock();
      } else {
        void initialize();
      }
    }

    function contextLost(event: Event) {
      event.preventDefault();
      failed = true;
      section.dataset.portal = "fallback";
      stage.dataset.phase = "0";
      const opening = stage.querySelector<HTMLElement>("[data-hero-panel='0']");
      if (opening) opening.inert = false;
    }

    function resize() {
      sizeDirty = true;
      positionDirty = true;
      requestFrame();
    }

    function scroll() {
      positionDirty = true;
      requestFrame();
    }

    const intersection = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      resetClock();
    });
    const sizes = new ResizeObserver(resize);
    sizes.observe(stage);
    intersection.observe(stage);
    preference.addEventListener("change", syncPreference);
    document.addEventListener("visibilitychange", resetClock);
    window.addEventListener("scroll", scroll, { passive: true });
    surface.addEventListener("webglcontextlost", contextLost);
    syncPreference();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      intersection.disconnect();
      sizes.disconnect();
      preference.removeEventListener("change", syncPreference);
      document.removeEventListener("visibilitychange", resetClock);
      window.removeEventListener("scroll", scroll);
      surface.removeEventListener("webglcontextlost", contextLost);
      model?.dispose();
    };
  }, []);

  function toggleMotion() {
    play.current = !play.current;
    setPlaying(play.current);
    redraw.current();
  }

  return (
    <section className="hero portal-hero" id="home" aria-labelledby="hero-title" ref={runway}>
      <div className="portal-stage" ref={viewport} data-phase="0">
        <div className="portal-media" aria-hidden="true">
          <picture className="portal-poster">
            <source media="(max-width: 700px)" srcSet="/media/aero-portal-mobile-royal.webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/aero-portal-poster-royal.webp" alt="" width="1440" height="828" fetchPriority="high" />
          </picture>
          <canvas ref={canvas} className="portal-canvas" />
        </div>
        {children}
        <div className="portal-copy portal-copy-signal shell" data-hero-panel="1" inert>
          <div>
            <p className="mono">02 / Signal routing</p>
            <h2>From signal<br />to system.</h2>
            <p>Aero connects the tools, data, and decisions behind the work.</p>
          </div>
        </div>
        <div className="portal-copy portal-copy-core shell" data-hero-panel="2" inert>
          <div>
            <p className="mono">03 / Aero system core</p>
            <h2>Built from<br />the core out.</h2>
            <p>Design, software, and automation built around how your team works.</p>
          </div>
        </div>
        <div className="portal-caption shell mono">
          <span className="portal-hint">Scroll to explore</span>
          <div className="portal-actions">
            <button type="button" className="portal-motion" onClick={toggleMotion}>{playing ? "Pause motion" : "Resume motion"}</button>
            <a href="#intro">Skip sequence</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Laptop({ project }: { project: (typeof projects)[number] }) {
  const laptop = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function turn(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = unit((event.clientX - bounds.left) / bounds.width) - .5;
    const y = unit((event.clientY - bounds.top) / bounds.height) - .5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const device = laptop.current;
      if (device) {
        device.style.transitionDuration = "75ms";
        device.style.transform = `perspective(1000px) rotateX(${5 - y * 18}deg) rotateY(${x * 30}deg) rotateZ(${x * 4 - 2}deg)`;
      }
    });
  }

  function reset() {
    cancelAnimationFrame(frame.current);
    const device = laptop.current;
    if (device) {
      device.style.transitionDuration = "";
      device.style.transform = "";
    }
  }

  return (
    <div className={"project-art " + project.color} onPointerMove={turn} onPointerLeave={reset}>
      <Image className="project-cover" src={project.image} alt="" width={1100} height={660} />
      <div className="project-device" aria-hidden="true" ref={laptop}>
        <div className="device-screen">
          <Image src={project.screen} alt="" width={1100} height={687} />
        </div>
        <div className="device-base" />
      </div>
    </div>
  );
}

export function ProjectGallery() {
  const gallery = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const measures = useRef({ distance: 0, travel: 0, stops: [0], header: 0 });

  useEffect(() => {
    const root = gallery.current!;
    const windowElement = stage.current!;
    const strip = track.current!;
    const preference = window.matchMedia(reducedMotion);
    let needsMeasure = true;
    let pinned = false;
    let lastOffset = Number.NaN;

    function measure() {
      lastOffset = Number.NaN;
      pinned = !preference.matches && window.innerHeight >= 470;
      root.toggleAttribute("data-pinned", pinned);
      if (!pinned) {
        strip.style.transform = "";
        root.style.minHeight = "";
        return;
      }
      const header = parseFloat(getComputedStyle(windowElement).top) || 0;
      const distance = Math.max(0, strip.scrollWidth - windowElement.clientWidth);
      const travel = Math.max(1, distance * (window.innerWidth < 760 ? 1.13 : 1.05));
      const cards = Array.from(strip.querySelectorAll<HTMLElement>(".project"));
      const anchor = cards[0].offsetLeft;
      const stops = cards.map((card) => Math.min(distance, card.offsetLeft - anchor));
      measures.current = { distance, travel, stops, header };
      root.style.minHeight = (windowElement.offsetHeight + travel) + "px";
    }

    function draw() {
      frame.current = 0;
      if (needsMeasure) {
        needsMeasure = false;
        measure();
      }
      if (!pinned) return;
      const { distance, travel, header } = measures.current;
      const progress = unit((header - root.getBoundingClientRect().top) / travel);
      const x = distance * progress;
      if (x === lastOffset) return;
      lastOffset = x;
      strip.style.transform = `translate3d(${-x}px, 0, 0)`;

    }

    function schedule() {
      if (!frame.current) frame.current = requestAnimationFrame(draw);
    }

    function resize() {
      needsMeasure = true;
      schedule();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(windowElement);
    observer.observe(strip);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    preference.addEventListener("change", resize);
    draw();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      preference.removeEventListener("change", resize);
    };
  }, []);

  function go(index: number, behavior: ScrollBehavior) {
    const root = gallery.current!;
    if (!root.hasAttribute("data-pinned")) return;
    const { distance, travel, stops, header } = measures.current;
    const item = Math.max(0, Math.min(stops.length - 1, index));
    const y = root.getBoundingClientRect().top + window.scrollY - header;
    window.scrollTo({ top: y + (distance ? stops[item] / distance * travel : 0), behavior });
  }

  return (
    <section id="work" className="project-gallery" aria-labelledby="work-title" ref={gallery}>
      <div className="gallery-stage" ref={stage}>
        <div className="shell gallery-heading">
          <div><p className="mono">Selected work</p><h2 id="work-title" data-slide-wording>Built for the real world.</h2></div>

        </div>
        <div className="gallery-window">
          <div className="gallery-track" ref={track}>
            {projects.map((project, index) => (
              <article className="project" key={project.host}>
                <a className="project-link" href={project.href} target="_blank" rel="noreferrer" aria-label={"Visit " + project.name + " (opens in a new tab)"} onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) go(index, "instant"); }}>
                  <Laptop project={project} />
                  <div className="project-caption">
                    <div><p className="mono">{project.category}</p><h3>{project.name}</h3></div>
                    <span className="project-visit">Visit site</span>
                  </div>
                </a>
                <p className="project-description">{project.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
