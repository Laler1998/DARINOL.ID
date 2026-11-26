"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Language } from "@/lib/copy";
import type { SponsorPlacementOption } from "@/lib/sponsor-placements";
import { SponsorInquiryForm } from "@/components/sponsor-inquiry-form";

const pageCopy = {
  id: {
    documentTitle: "Pasang Iklan | Darinol",
    metaDescription: "Ajukan penempatan promosi brand atau produk di Darinol Trend Radar.",
    back: "Kembali ke radar",
    eyebrow: "KEMITRAAN DARINOL",
    title: "Bawa brand Anda",
    titleAccent: "ke tengah tren.",
    introduction: "Jangkau pembaca saat mereka mencari tahu apa yang sedang ramai. Ceritakan brand Anda; tim Darinol akan membantu memilih format yang paling sesuai.",
    previewLabel: "PRATINJAU PENEMPATAN",
    previewHeadline: "Brand Anda, hadir di tengah sinyal yang relevan.",
    previewBody: "Tampil kontekstual di radar tren Darinol — jelas, terkurasi, dan nyaman dibaca.",
    previewCta: "Ditempatkan dengan konteks",
    processEyebrow: "LANGKAH BERIKUTNYA",
    processTitle: "Dari pengajuan ke penayangan",
    process: [
      "Kirim detail brand dan pilih format yang diminati.",
      "Tim Darinol meninjau kesesuaian brand dan materi.",
      "Kami menghubungi Anda untuk konfirmasi jadwal dan penawaran.",
    ],
    footer: "Radar tren dan berita terbaru",
    language: "Bahasa",
  },
  en: {
    documentTitle: "Advertise with Darinol | Darinol",
    metaDescription: "Inquire about brand and product placements on Darinol Trend Radar.",
    back: "Back to radar",
    eyebrow: "DARINOL PARTNERSHIPS",
    title: "Bring your brand",
    titleAccent: "into the conversation.",
    introduction: "Reach readers while they discover what is gaining momentum. Tell us about your brand, and the Darinol team will help find the right placement.",
    previewLabel: "PLACEMENT PREVIEW",
    previewHeadline: "Your brand, alongside signals that matter.",
    previewBody: "Show up in context on Darinol Trend Radar — clear, curated, and easy to read.",
    previewCta: "Placed with context",
    processEyebrow: "WHAT HAPPENS NEXT",
    processTitle: "From inquiry to placement",
    process: [
      "Share your brand details and choose the formats you are interested in.",
      "The Darinol team reviews the brand and creative for fit.",
      "We will contact you to confirm timing and a proposal.",
    ],
    footer: "Trend radar and latest news",
    language: "Language",
  },
} satisfies Record<Language, Record<string, string | string[]>>;

export function SponsorInquiryPage({
  initialPlacement,
  initialLanguage,
}: {
  initialPlacement: SponsorPlacementOption["id"];
  initialLanguage: Language;
}) {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const t = pageCopy[language];

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("darinol-language");
    if (storedLanguage === "id" || storedLanguage === "en") setLanguage(storedLanguage);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("darinol-language", language);
    document.documentElement.lang = language;
    document.title = t.documentTitle;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.metaDescription);
    document.cookie = `darinol-language=${language}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }, [language, t]);

  return (
    <div className="sponsor-page">
      <div className="sponsor-page-glow sponsor-page-glow-one" aria-hidden="true" />
      <div className="sponsor-page-glow sponsor-page-glow-two" aria-hidden="true" />
      <div className="sponsor-page-shell">
        <header className="sponsor-page-header">
          <Link className="sponsor-wordmark" href="/" aria-label="Darinol home">
            Darinol<span>.</span>
          </Link>
          <div className="sponsor-header-actions">
            <div className="sponsor-language-switch" role="group" aria-label={t.language}>
              {(["id", "en"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={language === option}
                  onClick={() => setLanguage(option)}
                >
                  {option.toUpperCase()}
                </button>
              ))}
            </div>
            <Link className="sponsor-back-link" href="/">
              <span aria-hidden="true">←</span>
              {t.back}
            </Link>
          </div>
        </header>

        <main className="sponsor-page-main">
          <section className="sponsor-page-hero" data-scroll-reveal>
            <p className="sponsor-eyebrow"><span aria-hidden="true" />{t.eyebrow}</p>
            <h1>{t.title} <span>{t.titleAccent}</span></h1>
            <p className="sponsor-page-intro">{t.introduction}</p>
          </section>

          <div className="sponsor-page-grid">
            <SponsorInquiryForm initialPlacement={initialPlacement} language={language} />

            <aside className="sponsor-page-aside">
              <section className="sponsor-preview-card" data-scroll-reveal>
                <div className="sponsor-preview-top">
                  <span className="sponsor-live-dot" aria-hidden="true" />
                  <span>{t.previewLabel}</span>
                  <span className="sponsor-preview-mark">DARINOL / SIGNAL</span>
                </div>
                <div className="sponsor-preview-art" aria-hidden="true">
                  <span className="sponsor-preview-ring sponsor-preview-ring-one" />
                  <span className="sponsor-preview-ring sponsor-preview-ring-two" />
                  <span className="sponsor-preview-signal">↗</span>
                </div>
                <p className="sponsor-preview-brand">BRAND <span>×</span> TREND</p>
                <h2>{t.previewHeadline}</h2>
                <p className="sponsor-preview-copy">{t.previewBody}</p>
                <span className="sponsor-preview-cta">{t.previewCta}<span aria-hidden="true"> ↗</span></span>
              </section>

              <section className="sponsor-process-card" data-scroll-reveal>
                <p className="sponsor-card-eyebrow">{t.processEyebrow}</p>
                <h2>{t.processTitle}</h2>
                <ol>
                  {t.process.map((step, index) => (
                    <li key={step}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{step}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </aside>
          </div>
        </main>

        <footer className="sponsor-page-footer">
          <span>© Darinol</span>
          <span>{t.footer}</span>
        </footer>
      </div>
    </div>
  );
}
