"use client";

import { useState } from "react";
import type { Language } from "@/lib/copy";
import { sponsorPlacementOptions, type SponsorPlacementOption } from "@/lib/sponsor-placements";

type PlacementText = {
  name: string;
  description: string;
  sizeGuide: string;
  imageGuide: string;
};

type FormCopy = {
  brandEyebrow: string;
  brandHeading: string;
  brandName: string;
  productUrl: string;
  httpsHint: string;
  productDescription: string;
  descriptionPlaceholder: string;
  requestedTrend: string;
  trendPlaceholder: string;
  trendHint: string;
  logoUrl: string;
  logoHint: string;
  contactEyebrow: string;
  contactHeading: string;
  contactName: string;
  email: string;
  whatsapp: string;
  placementEyebrow: string;
  placementHeading: string;
  placementHelp: string;
  materialEyebrow: string;
  materialHeading: string;
  uploadLabel: string;
  fileHint: string;
  paymentTitle: string;
  paymentBody: string;
  consent: string;
  sending: string;
  submit: string;
  successNotified: string;
  successNotNotified: string;
  errorInvalid: string;
  errorForbidden: string;
  errorTooLarge: string;
  errorRateLimit: string;
  errorUnavailable: string;
  errorGeneric: string;
  errorNetwork: string;
  errorResponse: string;
  placements: Record<SponsorPlacementOption["id"], PlacementText>;
};

const formCopy: Record<Language, FormCopy> = {
  id: {
    brandEyebrow: "01 · Brand",
    brandHeading: "Ceritakan tentang brand Anda",
    brandName: "Nama brand / bisnis",
    productUrl: "Website / halaman produk",
    httpsHint: "Gunakan URL HTTPS yang bisa ditinjau tim Darinol.",
    productDescription: "Deskripsi produk / pesan iklan",
    descriptionPlaceholder: "Jelaskan produk dan pesan yang ingin ditampilkan.",
    requestedTrend: "Topik tren yang ingin diangkat (opsional)",
    trendPlaceholder: "Contoh: tren pembayaran digital di UMKM",
    trendHint: "Tim Darinol meninjau topik secara editorial; skor sinyal tidak dibuat-buat.",
    logoUrl: "URL logo (opsional)",
    logoHint: "Sebagai referensi materi; ukuran rekomendasi mengikuti format yang dipilih.",
    contactEyebrow: "02 · Kontak",
    contactHeading: "Ke mana tim kami menghubungi?",
    contactName: "Nama kontak",
    email: "Email",
    whatsapp: "WhatsApp (opsional)",
    placementEyebrow: "03 · Penempatan",
    placementHeading: "Pilih format penempatan",
    placementHelp: "Boleh pilih lebih dari satu. Tim Darinol akan mengonfirmasi ketersediaannya.",
    materialEyebrow: "04 · Materi",
    materialHeading: "Punya desain iklan?",
    uploadLabel: "Upload file desain (opsional)",
    fileHint: "JPG, PNG, WebP, atau PDF · maks. 4 MB. File disimpan privat dan hanya ditinjau tim Darinol; iklan tidak tayang otomatis. Bisa dikirim belakangan jika desain belum siap.",
    paymentTitle: "Pembayaran online belum tersedia.",
    paymentBody: "Belum ada tagihan saat mengirim form ini. Tim Darinol akan menghubungi Anda setelah meninjau pengajuan untuk membahas penawaran dan metode pembayaran.",
    consent: "Saya setuju dihubungi Darinol untuk menindaklanjuti pengajuan ini.",
    sending: "Mengirim pengajuan...",
    submit: "Kirim pengajuan",
    successNotified: "Pengajuan diterima dan notifikasi email terkirim{file}. Materi tidak tayang sebelum disetujui. Pembayaran belum diminta.",
    successNotNotified: "Pengajuan tersimpan, tetapi notifikasi email belum terkirim. Tim mungkin belum melihat pengajuan ini; coba hubungi Darinol secara langsung.",
    errorInvalid: "Periksa kembali detail brand, tautan, pilihan format, dan file desain lalu coba lagi.",
    errorForbidden: "Permintaan tidak dapat diverifikasi. Muat ulang halaman lalu kirim kembali.",
    errorTooLarge: "Ukuran file melebihi batas 4 MB. Pilih file yang lebih kecil.",
    errorRateLimit: "Pengajuan baru saja dikirim. Tunggu 15 menit sebelum mencoba lagi.",
    errorUnavailable: "Layanan pengajuan sedang tidak tersedia. Coba kirim tanpa file desain atau ulangi beberapa saat lagi.",
    errorGeneric: "Pengajuan belum dapat dikirim. Coba lagi nanti.",
    errorNetwork: "Koneksi bermasalah. Periksa jaringan Anda lalu coba kirim lagi.",
    errorResponse: "Respons server tidak dapat dibaca. Coba lagi nanti.",
    placements: {
      "homepage-radar-bottom": {
        name: "Banner bawah radar",
        description: "Kartu selebar area konten, setelah daftar tren utama.",
        sizeGuide: "Desktop horizontal · ponsel bertumpuk",
        imageGuide: "Logo horizontal, rekomendasi 600 × 360 px",
      },
      "homepage-sidebar": {
        name: "Kartu ringkas sidebar",
        description: "Muncul di bawah ringkasan Radar Aktif pada layar desktop.",
        sizeGuide: "Kolom samping · ponsel selebar konten",
        imageGuide: "Logo persegi, rekomendasi 400 × 400 px",
      },
      "homepage-inline": {
        name: "Sisipan di tren",
        description: "Muncul di antara sinyal tren pertama dan kedua.",
        sizeGuide: "Selebar daftar tren · ponsel bertumpuk",
        imageGuide: "Logo horizontal, rekomendasi 600 × 360 px",
      },
    },
  },
  en: {
    brandEyebrow: "01 · Brand",
    brandHeading: "Tell us about your brand",
    brandName: "Brand / business name",
    productUrl: "Website / product page",
    httpsHint: "Use an HTTPS URL the Darinol team can review.",
    productDescription: "Product description / ad message",
    descriptionPlaceholder: "Describe your product and the message you want to share.",
    requestedTrend: "Trend topic you would like to feature (optional)",
    trendPlaceholder: "For example: digital payments for small businesses",
    trendHint: "The Darinol team reviews topics editorially; signal scores are never fabricated.",
    logoUrl: "Logo URL (optional)",
    logoHint: "For creative reference; recommended dimensions depend on the selected placement.",
    contactEyebrow: "02 · Contact",
    contactHeading: "How can our team reach you?",
    contactName: "Contact name",
    email: "Email",
    whatsapp: "WhatsApp (optional)",
    placementEyebrow: "03 · Placement",
    placementHeading: "Choose your placements",
    placementHelp: "Select one or more. The Darinol team will confirm availability.",
    materialEyebrow: "04 · Creative",
    materialHeading: "Have an ad design ready?",
    uploadLabel: "Upload design file (optional)",
    fileHint: "JPG, PNG, WebP, or PDF · max 4 MB. Files are stored privately and reviewed only by the Darinol team; ads are never published automatically. You can send the design later if it is not ready yet.",
    paymentTitle: "Online payment is not available yet.",
    paymentBody: "There is no charge when you submit this form. After reviewing your inquiry, the Darinol team will contact you to discuss a proposal and payment options.",
    consent: "I agree to be contacted by Darinol about this inquiry.",
    sending: "Sending inquiry...",
    submit: "Send inquiry",
    successNotified: "Your inquiry was received and an email notification was sent{file}. Your creative will not run before approval. No payment has been requested.",
    successNotNotified: "Your inquiry was saved, but the email notification was not sent. The team may not have seen it yet; please contact Darinol directly.",
    errorInvalid: "Check your brand details, links, selected placements, and design file, then try again.",
    errorForbidden: "We could not verify this request. Reload the page and submit it again.",
    errorTooLarge: "The file exceeds the 4 MB limit. Choose a smaller file.",
    errorRateLimit: "An inquiry was just submitted. Please wait 15 minutes before trying again.",
    errorUnavailable: "The inquiry service is unavailable. Try submitting without a design file or try again shortly.",
    errorGeneric: "Your inquiry could not be sent. Please try again later.",
    errorNetwork: "There was a connection problem. Check your network and try again.",
    errorResponse: "The server response could not be read. Please try again later.",
    placements: {
      "homepage-radar-bottom": {
        name: "Radar-bottom banner",
        description: "A content-width card displayed after the main trend list.",
        sizeGuide: "Horizontal on desktop · stacked on mobile",
        imageGuide: "Horizontal logo, recommended 600 × 360 px",
      },
      "homepage-sidebar": {
        name: "Sidebar feature card",
        description: "Displayed below the Active Radar summary on desktop.",
        sizeGuide: "Sidebar column · content-width on mobile",
        imageGuide: "Square logo, recommended 400 × 400 px",
      },
      "homepage-inline": {
        name: "In-feed trend placement",
        description: "Displayed between the first and second trend signals.",
        sizeGuide: "Trend-list width · stacked on mobile",
        imageGuide: "Horizontal logo, recommended 600 × 360 px",
      },
    },
  },
};

const fieldClassName = "sponsor-field";

export function SponsorInquiryForm({
  initialPlacement,
  language,
}: {
  initialPlacement: SponsorPlacementOption["id"];
  language: Language;
}) {
  const [selectedPlacements, setSelectedPlacements] = useState<string[]>([initialPlacement]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const t = formCopy[language];

  function togglePlacement(placement: string) {
    setSelectedPlacements((current) => current.includes(placement)
      ? current.filter((item) => item !== placement)
      : [...current, placement]);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/sponsor-inquiries", {
        method: "POST",
        body: formData,
      });

      let result: { ok?: boolean; file_uploaded?: boolean; notification_sent?: boolean };
      try {
        result = await response.json() as typeof result;
      } catch {
        setFeedback({ type: "error", message: t.errorResponse });
        return;
      }

      if (!response.ok || !result.ok) {
        const statusMessages: Partial<Record<number, string>> = {
          400: t.errorInvalid,
          403: t.errorForbidden,
          413: t.errorTooLarge,
          429: t.errorRateLimit,
          503: t.errorUnavailable,
        };
        setFeedback({ type: "error", message: statusMessages[response.status] ?? t.errorGeneric });
        return;
      }

      form.reset();
      setSelectedPlacements([initialPlacement]);
      setFeedback({
        type: "success",
        message: result.notification_sent
          ? t.successNotified.replace("{file}", result.file_uploaded ? (language === "id" ? ", termasuk file desain" : ", including the design file") : "")
          : t.successNotNotified,
      });
    } catch (error) {
      console.error("Sponsor inquiry submission failed.", error);
      setFeedback({ type: "error", message: t.errorNetwork });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="sponsor-inquiry-form" onSubmit={handleSubmit} data-scroll-reveal>
      <section className="sponsor-form-card" aria-labelledby="advertiser-details-title">
        <div className="sponsor-form-heading">
          <p className="sponsor-card-eyebrow">{t.brandEyebrow}</p>
          <h2 id="advertiser-details-title">{t.brandHeading}</h2>
        </div>
        <div className="sponsor-fields-grid">
          <label className="sponsor-label">
            {t.brandName}
            <input className={fieldClassName} name="brand_name" minLength={2} maxLength={100} autoComplete="organization" required />
          </label>
          <label className="sponsor-label">
            {t.productUrl}
            <input className={fieldClassName} name="product_url" type="url" inputMode="url" placeholder="https://" maxLength={2048} required />
            <span className="sponsor-field-hint">{t.httpsHint}</span>
          </label>
          <label className="sponsor-label sponsor-field-wide">
            {t.productDescription}
            <textarea className={`${fieldClassName} sponsor-textarea`} name="product_description" minLength={20} maxLength={1500} placeholder={t.descriptionPlaceholder} required />
          </label>
          <label className="sponsor-label sponsor-field-wide">
            {t.requestedTrend}
            <input className={fieldClassName} name="requested_trend" maxLength={160} placeholder={t.trendPlaceholder} />
            <span className="sponsor-field-hint">{t.trendHint}</span>
          </label>
          <label className="sponsor-label sponsor-field-wide">
            {t.logoUrl}
            <input className={fieldClassName} name="logo_url" type="url" inputMode="url" placeholder="https://" maxLength={2048} />
            <span className="sponsor-field-hint">{t.logoHint}</span>
          </label>
        </div>
      </section>

      <section className="sponsor-form-card" aria-labelledby="contact-details-title">
        <div className="sponsor-form-heading">
          <p className="sponsor-card-eyebrow">{t.contactEyebrow}</p>
          <h2 id="contact-details-title">{t.contactHeading}</h2>
        </div>
        <div className="sponsor-fields-grid">
          <label className="sponsor-label">
            {t.contactName}
            <input className={fieldClassName} name="contact_name" minLength={2} maxLength={100} autoComplete="name" required />
          </label>
          <label className="sponsor-label">
            {t.email}
            <input className={fieldClassName} name="contact_email" type="email" maxLength={254} autoComplete="email" required />
          </label>
          <label className="sponsor-label sponsor-field-wide">
            {t.whatsapp}
            <input className={fieldClassName} name="contact_whatsapp" type="tel" maxLength={40} autoComplete="tel" />
          </label>
        </div>
      </section>

      <section className="sponsor-form-card" aria-labelledby="placement-title">
        <div className="sponsor-form-heading">
          <p className="sponsor-card-eyebrow">{t.placementEyebrow}</p>
          <h2 id="placement-title">{t.placementHeading}</h2>
          <p id="placement-help" className="sponsor-placement-help">{t.placementHelp}</p>
        </div>
        <div className="sponsor-placement-grid" role="group" aria-labelledby="placement-title" aria-describedby="placement-help">
          {sponsorPlacementOptions.map((option) => {
            const placement = t.placements[option.id];
            return (
              <label key={option.id} className="sponsor-placement-card">
                <input
                  type="checkbox"
                  name="placements"
                  value={option.id}
                  checked={selectedPlacements.includes(option.id)}
                  onChange={() => togglePlacement(option.id)}
                />
                <span className="sponsor-placement-check" aria-hidden="true">✓</span>
                <span className="sponsor-placement-content">
                  <span className="sponsor-placement-name">{placement.name}</span>
                  <span className="sponsor-placement-description">{placement.description}</span>
                  <span className="sponsor-placement-guide">{placement.sizeGuide}<br />{placement.imageGuide}</span>
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <section className="sponsor-form-card" aria-labelledby="design-file-title">
        <div className="sponsor-form-heading">
          <p className="sponsor-card-eyebrow">{t.materialEyebrow}</p>
          <h2 id="design-file-title">{t.materialHeading}</h2>
        </div>
        <label className="sponsor-label">
          {t.uploadLabel}
          <input className={`${fieldClassName} sponsor-file-input`} name="design_file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" aria-describedby="design-file-help" />
        </label>
        <p id="design-file-help" className="sponsor-field-hint sponsor-file-hint">{t.fileHint}</p>
      </section>

      <div className="sponsor-payment-note sponsor-payment-note-form" role="note">
        <span className="sponsor-note-icon" aria-hidden="true">↗</span>
        <div>
          <p className="sponsor-payment-note-title">{t.paymentTitle}</p>
          <p className="sponsor-payment-note-copy">{t.paymentBody}</p>
        </div>
      </div>

      <label className="sponsor-consent">
        <input type="checkbox" name="contact_consent" value="yes" required />
        <span>{t.consent}</span>
      </label>

      <div className="sponsor-honeypot" aria-hidden="true">
        <label>Website <input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {feedback ? (
        <p className={`sponsor-feedback sponsor-feedback-${feedback.type}`} role="status" aria-live="polite">
          {feedback.message}
        </p>
      ) : null}

      <button className="sponsor-submit-button" type="submit" disabled={submitting || selectedPlacements.length === 0}>
        {submitting ? t.sending : t.submit}
        {submitting ? <span className="loading-spinner" aria-hidden="true" /> : <span aria-hidden="true">↗</span>}
      </button>
    </form>
  );
}
