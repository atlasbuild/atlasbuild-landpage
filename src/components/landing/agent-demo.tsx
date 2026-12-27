"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { Shape } from "@/lib/particle-shapes";
import { Stage } from "./stage";

const SCENARIOS = ["payment", "support", "site"] as const;
const STEPS = [0, 1, 2, 3];
const STEP_MS = 1500;

type Scenario = (typeof SCENARIOS)[number];
type Choice = "first" | "second";

/**
 * Simulação de um agente: percorre o ciclo sozinho e para quando a conta não
 * bate, esperando a decisão de quem está vendo a página. Nada é executado.
 */
export function AgentDemo({ children }: { children: React.ReactNode }) {
  const t = useTranslations("agent.demo");
  const stages = useTranslations("agent.stages");
  const [scenario, setScenario] = useState<Scenario>("payment");
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const asking = step === STEPS.length;
  const shape: Shape = choice ? "check" : asking ? "question" : "loop";

  useEffect(() => {
    if (!panelRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.3 },
    );
    observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || asking) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => setStep(still ? STEPS.length : step + 1),
      still ? 0 : STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [visible, asking, step]);

  function run(name: Scenario) {
    setScenario(name);
    setStep(0);
    setChoice(null);
  }

  return (
    <div className="agent">
      <div className="agent-side">
        {children}
        <div className="agent-tabs" role="group" aria-label={t("tabsLabel")}>
          {SCENARIOS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === scenario}
              onClick={() => run(name)}
            >
              {t(`scenarios.${name}.tab`)}
            </button>
          ))}
        </div>
        <Stage className="stage-agent" shape={shape} />
      </div>

      <div className="console" ref={panelRef}>
        <div className="console-bar">
          <span className={asking && !choice ? "led wait" : "led"} />
          <span>
            {choice ? t("done") : asking ? t("waiting") : t("running")}
          </span>
          <span className="console-note">{t("note")}</span>
        </div>
        <ol className="trace" aria-live="polite">
          {STEPS.map((i) => (
            <li
              key={`${scenario}-${i}`}
              className={
                i < step ? "did" : i === step && !asking ? "now" : undefined
              }
            >
              <span className="trace-stage">{stages(`${i}`)}</span>
              {i < step && (
                <div>
                  <code>{t(`scenarios.${scenario}.steps.${i}.call`)}</code>
                  <p>{t(`scenarios.${scenario}.steps.${i}.text`)}</p>
                </div>
              )}
            </li>
          ))}
        </ol>
        <div className="approval" aria-live="polite">
          {asking && !choice && (
            <>
              <p>{t(`scenarios.${scenario}.ask`)}</p>
              <div className="approval-actions">
                {(["first", "second"] as const).map((option) => (
                  <button
                    key={option}
                    className={option === "first" ? "btn" : "btn-ghost"}
                    type="button"
                    onClick={() => setChoice(option)}
                  >
                    {t(`scenarios.${scenario}.${option}.label`)}
                  </button>
                ))}
              </div>
            </>
          )}
          {choice && (
            <>
              <p className="approved">
                {t(`scenarios.${scenario}.${choice}.result`)}
              </p>
              <div className="approval-actions">
                <button
                  className="btn-ghost"
                  type="button"
                  onClick={() => run(scenario)}
                >
                  {t("again")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
