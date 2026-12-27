"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type { Shape } from "@/lib/particle-shapes";
import { Stage } from "./stage";

const SHAPES: Shape[] = ["flow", "loop", "docs", "network", "card", "window"];

export function CapabilityExplorer() {
  const t = useTranslations("capabilities.items");
  const [open, setOpen] = useState(0);

  return (
    <div className="explorer">
      <Stage className="stage-sticky" shape={SHAPES[open]} />
      <ul className="caps">
        {SHAPES.map((shape, i) => (
          <li key={shape} className={i === open ? "on" : undefined}>
            <h3>
              <button
                type="button"
                aria-expanded={i === open}
                aria-controls={`cap-${i}`}
                onClick={() => setOpen(i)}
              >
                {t(`${i}.title`)}
              </button>
            </h3>
            <div className="cap-body" id={`cap-${i}`} hidden={i !== open}>
              <p>{t(`${i}.text`)}</p>
              <p className="tags">{t(`${i}.tags`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
