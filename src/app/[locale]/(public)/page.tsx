import { useTranslations } from "next-intl";
import { AgentDemo } from "@/components/landing/agent-demo";
import { CapabilityExplorer } from "@/components/landing/capability-explorer";
import { DiagnosticChat } from "@/components/landing/diagnostic-chat";
import { ParticleStage } from "@/components/landing/particle-stage";
import { ProblemPrompt } from "@/components/landing/problem-prompt";
import { Reveal } from "@/components/landing/reveal";
import { Stage } from "@/components/landing/stage";

const STRIP_NUMBERS = ["2", "10+", "0", "∞"];
const PEOPLE = ["Fernando Rocha", "Luiz Felipe"];

export default function HomePage() {
  const t = useTranslations();
  const rich = (key: string) =>
    t.rich(key, {
      em: (chunks) => <em>{chunks}</em>,
      b: (chunks) => <b>{chunks}</b>,
    });

  return (
    <main>
      <ParticleStage />
      <Reveal />

      <div className="hero wrap">
        <div className="hero-text">
          <h1>{rich("hero.title")}</h1>
          <p className="sub">{t("hero.sub")}</p>
          <ProblemPrompt />
          <p className="hero-note">{t("hero.note")}</p>
        </div>
        <Stage className="stage-hero" shape="globe" />
      </div>

      <div className="strip wrap">
        {STRIP_NUMBERS.map((number, i) => (
          <div key={number}>
            <div className="n">{number}</div>
            <div className="t">{t(`hero.strip.${i}`)}</div>
          </div>
        ))}
      </div>

      <section id="problema" className="wrap sec two">
        <div>
          <h2>{t("problem.title")}</h2>
          <p className="lead">{t("problem.lead")}</p>
          <ul className="pain">
            {[0, 1, 2, 3, 4].map((i) => (
              <li key={i}>{rich(`problem.items.${i}`)}</li>
            ))}
          </ul>
        </div>
        <Stage className="stage-sticky" shape="sheet" />
      </section>

      <section id="agente" className="wrap sec">
        <AgentDemo>
          <h2>{t("agent.title")}</h2>
          <p className="lead">{t("agent.lead")}</p>
        </AgentDemo>
      </section>

      <section id="modelo" className="wrap sec split">
        <div className="split-head">
          <h2>{t("model.title")}</h2>
          <p className="lead">{t("model.lead")}</p>
        </div>
        <ul className="rows">
          {[0, 1, 2, 3].map((i) => (
            <li key={i}>
              <h3>{t(`model.cards.${i}.title`)}</h3>
              <p>{t(`model.cards.${i}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="capacidades" className="wrap sec">
        <h2>{t("capabilities.title")}</h2>
        <p className="lead">{t("capabilities.lead")}</p>
        <CapabilityExplorer />
        <p className="footnote">{rich("capabilities.footnote")}</p>
      </section>

      <section id="processo" className="wrap sec two flip">
        <div>
          <h2>{t("process.title")}</h2>
          <ol className="steps">
            {[0, 1, 2].map((i) => (
              <li className="pstep" key={i}>
                <h3>{t(`process.steps.${i}.title`)}</h3>
                <p className="meta">{t(`process.steps.${i}.meta`)}</p>
                <p>{t(`process.steps.${i}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
        <Stage className="stage-sticky" shape="route" />
      </section>

      <section id="quem" className="wrap sec">
        <h2>{t("about.title")}</h2>
        <p className="lead">{t("about.lead")}</p>
        <div className="people">
          {PEOPLE.map((name, i) => (
            <div className="person" key={name}>
              <h3>{name}</h3>
              <p className="meta">{t(`about.people.${i}.role`)}</p>
              <p>{t(`about.people.${i}.bio`)}</p>
            </div>
          ))}
        </div>
        <p className="quote">{t("about.quote")}</p>
      </section>

      <section id="fit" className="wrap sec">
        <h2>{t("fit.title")}</h2>
        <div className="fit">
          <div className="yes">
            <h3>{t("fit.yesTitle")}</h3>
            <ul>
              {[0, 1, 2, 3].map((i) => (
                <li key={i}>{t(`fit.yes.${i}`)}</li>
              ))}
            </ul>
          </div>
          <div className="no">
            <h3>{t("fit.noTitle")}</h3>
            <ul>
              {[0, 1, 2].map((i) => (
                <li key={i}>{t(`fit.no.${i}`)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="diagnostico" className="wrap sec">
        <h2>{t("start.title")}</h2>
        <p className="lead">{t("start.lead")}</p>
        <DiagnosticChat />
        <p className="direct">
          {t("start.direct")}{" "}
          <a href="mailto:contato@atlasbuild.io">contato@atlasbuild.io</a>
        </p>
      </section>
    </main>
  );
}
