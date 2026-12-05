"use client";

import { useEffect } from "react";

// Honeycomb background (2026-11-22). The drawing lives in globals.css («Panal»); these are the layers.

/** The site-wide lattice: margins on desktop and a patch behind subpage heroes, plus its pointer light
 *  (a frame the size of the page that only clips; the light is the small box inside). Goes inside <body>. */
export function PanalFondo() {
  return (
    <>
      <div aria-hidden="true" className="panal-fondo" />
      <div aria-hidden="true" className="panal-luz-marco panal-fondo-marco" data-panal-luz="">
        <div className="panal-fondo-luz" />
      </div>
    </>
  );
}

/** Lights the lattice around the pointer. Each [data-panal-luz] frame covers the same rectangle as its lattice and
 *  holds a box the size of the light circle; the box follows the pointer (translate) and its masks are shifted back
 *  by the same amount, so it lights exactly the lines underneath while only the box is repainted (2026-12-04: the
 *  light used to be a page-sized layer whose mask was repainted whole on every mouse move and scroll frame).
 *  Mouse only; nothing runs on touch screens or with reduced motion. */
export function PanalLuz() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let x = -9999;
    let y = -9999;
    let radio = 0; // half the box side (9rem), read from the box itself
    const ultimo = new WeakMap<HTMLElement, Record<string, string>>();
    const marcos = () => document.querySelectorAll<HTMLElement>("[data-panal-luz]");

    // writes only the properties that changed, so a still frame costs nothing
    const poner = (el: HTMLElement, valores: Record<string, string>) => {
      const antes = ultimo.get(el) ?? {};
      for (const k in valores) if (antes[k] !== valores[k]) el.style.setProperty(k, valores[k]);
      ultimo.set(el, valores);
    };

    const paint = () => {
      frame = 0;
      const dpr = window.devicePixelRatio || 1;
      marcos().forEach((marco) => {
        if (!radio) radio = ((marco.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0) / 2;
        const r = marco.getBoundingClientRect();
        const cx = x - r.left; // pointer inside the frame
        const cy = y - r.top;
        // the box sits on whole device pixels, so the lattice inside it is not resampled
        const bx = Math.round((cx - radio) * dpr) / dpr;
        const by = Math.round((cy - radio) * dpr) / dpr;
        poner(marco, {
          "--bx": `${bx}px`,
          "--by": `${by}px`,
          "--ox": `${-bx}px`,
          "--oy": `${-by}px`,
          "--cx": `${cx - bx}px`,
          "--cy": `${cy - by}px`,
          // the frame size stands in for the 100% the page-sized masks were drawn at
          "--cw": `${r.width}px`,
          "--ch": `${r.height}px`,
        });
        if (!("activo" in marco.dataset)) marco.dataset.activo = "";
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      schedule();
    };
    const leave = () => marcos().forEach((el) => delete el.dataset.activo);
    const resize = () => {
      radio = 0;
      schedule();
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  return null;
}
