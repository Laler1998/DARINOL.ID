import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SponsorInquiryPage as SponsorInquiryPageClient } from "@/components/sponsor-inquiry-page";
import type { Language } from "@/lib/copy";
import { sponsorPlacementOptions } from "@/lib/sponsor-placements";
import "./sponsor-page.css";

export const metadata: Metadata = {
  title: "Pasang Iklan",
  description: "Ajukan penempatan promosi brand atau produk di Darinol Trend Radar.",
  alternates: { canonical: "/pasang-iklan" },
};

export default async function SponsorInquiryPage({ searchParams }: { searchParams: Promise<{ placement?: string }> }) {
  const { placement } = await searchParams;
  const initialPlacement = sponsorPlacementOptions.find((option) => option.id === placement)?.id ?? "homepage-radar-bottom";
  const cookieStore = await cookies();
  const savedLanguage = cookieStore.get("darinol-language")?.value;
  const initialLanguage: Language = savedLanguage === "en" ? "en" : "id";

  return <SponsorInquiryPageClient initialPlacement={initialPlacement} initialLanguage={initialLanguage} />;
}