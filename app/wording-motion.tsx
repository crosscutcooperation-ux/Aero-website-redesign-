"use client";

import { useEffect } from "react";

const preferenceQuery = "(prefers-reduced-motion: reduce)";
const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/<>";

export function ScrambleText({ text, controlled = false }: { text: string; controlled?: boolean }) {
  return (
    <span className="scramble" data-scramble={controlled ? "controlled" : "on-enter"}>
      <span className="scramble-source">{text}</span>
      <span className="scramble-visual" aria-hidden="true" />
    </span>
  );
}

export function playScramble(element: HTMLElement) {
  const preference = window.matchMedia(preferenceQuery);
  if (preference.matches) return;

  const source = element.querySelector<HTMLElement>(".scramble-source");
  const surface = element.querySelector<HTMLElement>(".scramble-visual");
  if (!source || !surface) return;
  const characters = Array.from(source.textContent ?? "");
  if (!characters.length) return;

  let raf = 0;
  let start: number | undefined;
  let lastStep = -1;
  function finish() {
    cancelAnimationFrame(raf);
    element.removeAttribute("data-scrambling");
    surface!.textContent = "";
  }
  function draw(now: number) {
    if (preference.matches || !element.isConnected || document.hidden) {
      finish();
      return;
    }
    start ??= now;
    const elapsed = now - start;
    if (elapsed >= 570) {
      finish();
      return;
    }
    const step = Math.floor(elapsed / 48);
    if (step !== lastStep) {
      lastStep = step;
      const resolved = Math.floor(characters.length * (elapsed / 570) ** .9);
      surface!.textContent = characters.map((character, index) => {
        if (index < resolved || !/[\p{L}\p{N}]/u.test(character)) return character;
        return glyphs[Math.floor(Math.random() * glyphs.length)];
      }).join("");
    }
    raf = requestAnimationFrame(draw);
  }
  element.setAttribute("data-scrambling", "");
  raf = requestAnimationFrame(draw);
  return finish;
}

export function WordingMotion() {
  useEffect(() => {
    const preference = window.matchMedia(preferenceQuery);
    if (preference.matches) return;
    const cancel = new Set<() => void>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || preference.matches) continue;
        const target = entry.target as HTMLElement;
        observer.unobserve(target);
        if (target.hasAttribute("data-slide-wording")) {
          target.classList.add("wording-enter");
        } else {
          const stop = playScramble(target);
          if (stop) cancel.add(stop);
        }
      }
    }, { rootMargin: "0px 0px -7% 0px", threshold: .16 });
    document.querySelectorAll("[data-slide-wording], [data-scramble='on-enter']").forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      cancel.forEach((stop) => stop());
    };
  }, []);

  return null;
}
