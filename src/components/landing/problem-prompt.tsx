"use client";

import { useTranslations } from "next-intl";
import { CHOICES, PROBLEM_EVENT, type Problem } from "@/lib/diagnostic";

/** Primeira pergunta do diagnóstico já no topo; a resposta segue para o chat. */
export function ProblemPrompt() {
  const t = useTranslations("chat.steps.problem");

  function choose(problem: Problem) {
    window.dispatchEvent(
      new CustomEvent<Problem>(PROBLEM_EVENT, { detail: problem }),
    );
    document.getElementById("conversa")?.scrollIntoView();
  }

  return (
    <div className="prompt" role="group" aria-labelledby="prompt-question">
      <p id="prompt-question">
        {t("question")}
        <span className="caret" aria-hidden="true" />
      </p>
      <div className="prompt-chips">
        {CHOICES.problem.map((problem) => (
          <button key={problem} type="button" onClick={() => choose(problem)}>
            {t(`options.${problem}.label`)}
          </button>
        ))}
      </div>
    </div>
  );
}
