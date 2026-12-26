import { useTranslations } from "next-intl";
import { DiagnosticChat } from "@/components/landing/diagnostic-chat";
import { LandingEffects } from "@/components/landing/landing-effects";

const ROUTE_PATH =
  "M40 372 C 150 372, 170 258, 268 252 S 400 268, 452 150 S 540 88, 580 84";
const ROUTE_NODES = [
  { cx: 40, cy: 372, r: 4.5, delay: ".9s" },
  { cx: 268, cy: 252, r: 4.5, delay: "1.9s" },
  { cx: 452, cy: 150, r: 4.5, delay: "3.1s" },
  { cx: 580, cy: 84, r: 6, delay: "3.9s" },
];
const STRIP_NUMBERS = ["2", "10+", "0", "∞"];
const LOOP_X = [80, 300, 520, 740];
const PROCESS_PATH = "M46 296 C 130 296, 126 196, 200 182 S 304 158, 352 62";
const PROCESS_NODES = [
  { cx: 46, cy: 296, r: 6.5, labelY: 324, anchor: "start" },
  { cx: 200, cy: 182, r: 6.5, labelY: 210, anchor: "middle" },
  { cx: 352, cy: 62, r: 7.5, labelY: 38, anchor: "end" },
] as const;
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
      <LandingEffects />

      <div className="hero">
        <div className="grid-bg" />
        <div className="glow" />
        <svg
          className="route"
          viewBox="0 0 620 440"
          preserveAspectRatio="xMaxYMin meet"
          aria-hidden="true"
        >
          <path className="trail-ghost" d={ROUTE_PATH} />
          <path className="trail" pathLength={1} d={ROUTE_PATH} />
          {ROUTE_NODES.map(({ delay, ...circle }, index) => (
            <g key={delay} className="node" style={{ animationDelay: delay }}>
              <circle {...circle} />
              {index === ROUTE_NODES.length - 1 && (
                <circle
                  className="ping"
                  {...circle}
                  style={{ animationDelay: "4.2s" }}
                />
              )}
            </g>
          ))}
        </svg>
        <div className="wrap">
          <p className="eyebrow" style={{ marginBottom: 22 }}>
            {t("hero.eyebrow")}
          </p>
          <h1>{rich("hero.title")}</h1>
          <p className="sub">{t("hero.sub")}</p>
          <div className="cta-row">
            <a className="btn" href="#diagnostico">
              {t("hero.ctaPrimary")}
            </a>
            <a className="btn-ghost" href="#modelo">
              {t("hero.ctaSecondary")}
            </a>
          </div>
          <p className="hero-note">{t("hero.note")}</p>
          <div className="strip">
            {STRIP_NUMBERS.map((number, i) => (
              <div key={number}>
                <div className="n">{number}</div>
                <div className="t">{t(`hero.strip.${i}`)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section id="problema">
        <div className="wrap sec two">
          <div>
            <p className="eyebrow">{t("problem.eyebrow")}</p>
            <h2>{t("problem.title")}</h2>
            <p className="lead">{t("problem.lead")}</p>
          </div>
          <ul className="pain">
            {[0, 1, 2, 3, 4].map((i) => (
              <li key={i}>{rich(`problem.items.${i}`)}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="modelo">
        <div className="wrap sec">
          <p className="eyebrow">{t("model.eyebrow")}</p>
          <h2>{t("model.title")}</h2>
          <p className="lead">{t("model.lead")}</p>
          <div className="cards">
            {["A", "B", "C", "D"].map((letter, i) => (
              <div className="card" key={letter}>
                <span className="num">{letter}</span>
                <h3>{t(`model.cards.${i}.title`)}</h3>
                <p>{t(`model.cards.${i}.text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="capacidades">
        <div className="wrap sec">
          <p className="eyebrow">{t("capabilities.eyebrow")}</p>
          <h2>{t("capabilities.title")}</h2>
          <p className="lead">{t("capabilities.lead")}</p>
          <div className="caps">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div className="cap" key={i}>
                <h3>{t(`capabilities.items.${i}.title`)}</h3>
                <p>{t(`capabilities.items.${i}.text`)}</p>
                <div className="tags">
                  {t(`capabilities.items.${i}.tags`)
                    .split(", ")
                    .map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                </div>
              </div>
            ))}
          </div>
          <p className="lead footnote">{rich("capabilities.footnote")}</p>
        </div>
      </section>

      <section id="agente">
        <div className="wrap sec">
          <p className="eyebrow">{t("agent.eyebrow")}</p>
          <h2>{t("agent.title")}</h2>
          <p className="lead">{t("agent.lead")}</p>
          <div className="loop">
            <div className="loopbox">
              <svg viewBox="0 0 820 170" aria-hidden="true">
                <path className="lp-line" d="M80 56 L740 56" />
                <path
                  className="lp-line"
                  d="M740 56 C 800 56, 800 128, 740 128 L80 128 C 20 128, 20 56, 80 56"
                  opacity=".45"
                  strokeDasharray="4 6"
                />
                <path
                  id="lp-prog"
                  className="lp-done"
                  pathLength={1}
                  d="M80 56 L740 56"
                />
                {LOOP_X.map((x, i) => (
                  <g className="lp-st" key={x}>
                    <circle cx={x} cy="56" r="8" />
                    <text x={x} y="92">
                      {t(`agent.stages.${i}`)}
                    </text>
                  </g>
                ))}
                <circle
                  className="lp-halo"
                  id="lp-halo"
                  cx="80"
                  cy="56"
                  r="8"
                />
                <circle
                  className="lp-tok"
                  id="lp-tok"
                  cx="80"
                  cy="56"
                  r="4.5"
                />
              </svg>
              <p className="illus">{t("agent.caption")}</p>
            </div>
            <div className="log" id="log">
              {LOOP_X.map((x, i) => (
                <div className={i === 3 ? "ln warn" : "ln"} key={x}>
                  {t(`agent.log.${i}`)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="processo">
        <div className="wrap sec">
          <p className="eyebrow">{t("process.eyebrow")}</p>
          <h2>{t("process.title")}</h2>
          <div className="proc">
            <div className="proc-vis">
              <svg viewBox="0 0 400 350" aria-hidden="true">
                <path className="pv-ghost" d={PROCESS_PATH} />
                <path
                  id="pv-draw"
                  className="pv-draw"
                  pathLength={1}
                  d={PROCESS_PATH}
                />
                {PROCESS_NODES.map(({ labelY, anchor, ...circle }, i) => (
                  <g className="pv-n" key={circle.cx}>
                    <circle {...circle} />
                    <text x={circle.cx} y={labelY} textAnchor={anchor}>
                      {t(`process.nodes.${i}`)}
                    </text>
                  </g>
                ))}
              </svg>
              <p className="pv-cap">{t("process.caption")}</p>
            </div>
            <div>
              {[0, 1, 2].map((i) => (
                <div className="pstep" data-i={i} key={i}>
                  <div className="k">0{i + 1}</div>
                  <h3>{t(`process.steps.${i}.title`)}</h3>
                  <div className="w">{t(`process.steps.${i}.meta`)}</div>
                  <p>{t(`process.steps.${i}.text`)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="quem">
        <div className="wrap sec">
          <p className="eyebrow">{t("about.eyebrow")}</p>
          <h2>{t("about.title")}</h2>
          <p className="lead">{t("about.lead")}</p>
          <div className="people">
            {PEOPLE.map((name, i) => (
              <div className="person" key={name}>
                <div className="nm">{name}</div>
                <div className="rl">{t(`about.people.${i}.role`)}</div>
                <p>{t(`about.people.${i}.bio`)}</p>
              </div>
            ))}
          </div>
          <p className="quote">{t("about.quote")}</p>
        </div>
      </section>

      <section id="fit">
        <div className="wrap sec">
          <p className="eyebrow">{t("fit.eyebrow")}</p>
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
        </div>
      </section>

      <section id="diagnostico">
        <div className="wrap sec">
          <p className="eyebrow">{t("start.eyebrow")}</p>
          <h2>{t("start.title")}</h2>
          <p className="lead">{t("start.lead")}</p>
          <DiagnosticChat />
          <p className="direct">
            {t("start.direct")}{" "}
            <a href="mailto:contato@atlasbuild.io">contato@atlasbuild.io</a>
          </p>
        </div>
      </section>
    </main>
  );
}
