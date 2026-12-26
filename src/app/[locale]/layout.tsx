import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const messages = await getMessages({ locale });
  const metadata = messages.metadata as {
    title: string;
    description: string;
    keywords: string;
  };

  return {
    title: metadata.title,
    description: metadata.description,
    keywords: metadata.keywords,
    openGraph: {
      title: metadata.title,
      description: metadata.description,
      type: "website",
      locale: locale,
      alternateLocale: routing.locales.filter((l) => l !== locale),
    },
    twitter: {
      card: "summary_large_image",
      title: metadata.title,
      description: metadata.description,
    },
    alternates: {
      canonical: "./",
      languages: {
        pt: "/pt",
        en: "/en",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isVercelDeployment = process.env.VERCEL === "1";

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as "pt" | "en")) {
    notFound();
  }

  const messages = await getMessages({ locale });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Atlas Build",
    description: (messages.metadata as { description: string }).description,
    email: "contato@atlasbuild.io",
    url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}`,
    sameAs: [],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Sales",
      availableLanguage: ["Portuguese", "English"],
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "BR",
    },
    areaServed: "Worldwide",
    knowsAbout: [
      "Process automation",
      "AI agents",
      "RAG",
      "Systems integration",
      "Payments",
      "Custom software",
    ],
  };

  return (
    <html lang={locale}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${inter.variable} ${instrumentSerif.variable} font-sans antialiased`}
      >
        <NextIntlClientProvider messages={messages}>
          {children}
          {isVercelDeployment && <Analytics />}
          {isVercelDeployment && <SpeedInsights />}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
