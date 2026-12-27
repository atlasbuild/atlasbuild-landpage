"use client";

import { useEffect } from "react";

const TARGETS =
  ".sec h2,.lead,.pain li,.rows li,.pstep,.person,.quote,.fit > div";

/** Entrada suave ao rolar. Sem JavaScript, todo o conteúdo continua visível. */
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("rv");
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
