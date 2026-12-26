"use client";

import { useEffect } from "react";

const REVEAL =
  ".sec .eyebrow,.sec h2,.lead,.pain li,.card,.cap,.person,.quote,.fit > div,.strip > div";

type Cleanup = () => void;

function revealOnScroll(): Cleanup {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
  );
  document.querySelectorAll<HTMLElement>(REVEAL).forEach((el, i) => {
    if (el.getBoundingClientRect().top < window.innerHeight - 40) {
      el.classList.add("in");
      return;
    }
    el.classList.add("rv");
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    observer.observe(el);
  });
  return () => observer.disconnect();
}

/** Ponto dourado que percorre a rota do hero. */
function heroAgent(): Cleanup {
  const svg = document.querySelector(".route");
  const trail = svg?.querySelector<SVGPathElement>(".trail");
  if (!svg || !trail) return () => {};

  const make = (name: string, r: string) => {
    const circle = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    circle.setAttribute("class", name);
    circle.setAttribute("r", r);
    return svg.appendChild(circle);
  };
  const circles = [make("agent-halo", "11"), make("agent", "4")];
  const length = trail.getTotalLength();
  const duration = 7000;
  let start = 0;
  let frame = 0;
  let visible = false;
  let ready = false;

  const step = (now: number) => {
    start ||= now;
    const elapsed = (now - start) % (duration + 1800);
    const k = Math.min(elapsed / duration, 1);
    const eased = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    const point = trail.getPointAtLength(eased * length);
    for (const circle of circles) {
      circle.style.opacity = elapsed < duration ? "1" : "0";
      circle.setAttribute("cx", String(point.x));
      circle.setAttribute("cy", String(point.y));
    }
    frame = requestAnimationFrame(step);
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    if (visible && ready) frame = requestAnimationFrame(step);
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(svg);
  const timer = setTimeout(() => {
    ready = true;
    sync();
  }, 4200);

  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    observer.disconnect();
    circles.forEach((circle) => circle.remove());
  };
}

/** Ciclo observa, decide, executa, confere. */
function agentLoop(reduce: boolean): Cleanup {
  const log = document.getElementById("log");
  const token = document.getElementById("lp-tok");
  const progress = document.getElementById("lp-prog");
  const halo = document.getElementById("lp-halo");
  const stages = [...document.querySelectorAll(".lp-st")];
  if (!log || !token || !progress || !halo) return () => {};

  const lines = [...log.children];
  const span = 660;
  const mark = (index: number) => {
    for (const list of [stages, lines])
      list.forEach((el, i) => el.classList.toggle("on", i <= index));
  };
  if (reduce) {
    mark(stages.length - 1);
    token.style.opacity = "0";
    return () => {};
  }

  const timers = new Set<ReturnType<typeof setTimeout>>();
  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };
  const run = (index: number) => {
    if (index === stages.length) {
      later(() => {
        mark(-1);
        token.style.transition = "opacity .5s";
        token.style.opacity = "0";
        token.style.transform = "translateX(0px)";
        progress.style.strokeDashoffset = "1";
        later(() => {
          token.style.transition = "";
          run(0);
        }, 900);
      }, 2200);
      return;
    }
    const offset = (span / (stages.length - 1)) * index;
    token.style.opacity = "1";
    token.style.transform = `translateX(${offset}px)`;
    progress.style.strokeDashoffset = String(1 - offset / span);
    later(() => {
      mark(index);
      halo.setAttribute("cx", String(80 + offset));
      halo.classList.remove("hit");
      halo.getBoundingClientRect();
      halo.classList.add("hit");
    }, 1150);
    later(() => run(index + 1), 2000);
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      run(0);
    },
    { threshold: 0.25 },
  );
  observer.observe(log);

  return () => {
    observer.disconnect();
    timers.forEach(clearTimeout);
  };
}

function processSteps(reduce: boolean): Cleanup {
  const steps = [...document.querySelectorAll<HTMLElement>(".pstep")];
  const nodes = [...document.querySelectorAll(".pv-n")];
  const line = document.getElementById("pv-draw");
  if (!line) return () => {};
  const stops = [0.34, 0.68, 1];

  if (reduce || window.innerWidth < 900) {
    [...steps, ...nodes].forEach((el) => el.classList.add("on"));
    line.style.strokeDashoffset = "0";
    return () => {};
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const index = Number((entry.target as HTMLElement).dataset.i);
        steps.forEach((el, i) => el.classList.toggle("on", i === index));
        nodes.forEach((el, i) => el.classList.toggle("on", i <= index));
        line.style.strokeDashoffset = String(1 - stops[index]);
      }
    },
    { rootMargin: "-45% 0px -45% 0px" },
  );
  steps.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

/** Animações da página. Sem JavaScript, todo o conteúdo continua visível. */
export function LandingEffects() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups = [agentLoop(reduce), processSteps(reduce)];
    if (!reduce) cleanups.push(revealOnScroll(), heroAgent());
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
