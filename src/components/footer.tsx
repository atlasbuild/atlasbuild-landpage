import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("footer");

  return (
    <footer>
      <div className="wrap fnav">
        <span>© {new Date().getFullYear()} Atlas Build</span>
        <a href="#modelo">{t("model")}</a>
        <a href="#capacidades">{t("capabilities")}</a>
        <a href="#diagnostico">{t("diagnostic")}</a>
        <span className="sp">{t("tagline")}</span>
      </div>
    </footer>
  );
}
