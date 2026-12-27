import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";

export function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();

  return (
    <header>
      <nav className="wrap nav">
        <Link className="logo" href={`/${locale}`}>
          <svg className="mark" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle
              cx="12"
              cy="12"
              r="10.2"
              stroke="var(--gold)"
              strokeWidth="1.5"
            />
            <path
              d="M12 1.8v20.4M2 12h20M5 5.2c3.8 2.4 10.2 2.4 14 0M5 18.8c3.8-2.4 10.2-2.4 14 0"
              stroke="var(--gold)"
              strokeWidth=".9"
              opacity=".55"
            />
          </svg>
          Atlas Build
        </Link>
        <a className="lnk" href="#modelo">
          {t("model")}
        </a>
        <a className="lnk" href="#capacidades">
          {t("capabilities")}
        </a>
        <a className="lnk" href="#processo">
          {t("process")}
        </a>
        <a className="lnk" href="#quem">
          {t("about")}
        </a>
        <a className="btn nav-cta" href="#diagnostico">
          {t("cta")}
        </a>
        <div className="lang" role="group" aria-label={t("language")}>
          {routing.locales.map((code) => (
            <Link
              key={code}
              href={`/${code}`}
              hrefLang={code}
              lang={code}
              aria-current={code === locale ? "true" : undefined}
            >
              {code.toUpperCase()}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
