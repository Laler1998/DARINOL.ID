"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SponsorSlots } from "@/lib/sponsors";
import type { Topic, TopicArticle, TrendsPayload } from "@/lib/types";
import { articleSummaryHref } from "@/lib/article-summary";
import "./darinol.css";

type ContentBrief = {
  format: string;
  angle: string;
  hook: string;
  structure: string[];
  caption: string;
  hashtags: string[];
  cta: string;
  seoTitle: string;
  focusKeyword: string;
  searchIntent: string;
  metaDescription: string;
  seoOutline: string[];
  faqs: { question: string; answer: string }[];
};

type NewsItem = TopicArticle & { topicId: string; topicName: string };
type ChatMessage = { role: "user" | "assistant"; content: string };
type Language = "id" | "en";
const platformOptions = ["Instagram", "TikTok", "YouTube", "YouTube Shorts", "Facebook", "Threads", "X", "LinkedIn", "WhatsApp Channel"] as const;
const emotionOptions = ["curious", "happy", "empathetic", "inspiring", "surprised", "concerned", "calm", "humorous", "nostalgic", "confident", "reflective", "appreciative"] as const;
const hookStyleOptions = ["question", "curiosity-gap", "story", "fact", "contrast", "direct", "statistic", "bold-claim", "relatable", "list-preview"] as const;
type Emotion = (typeof emotionOptions)[number];
type HookStyle = (typeof hookStyleOptions)[number];

function renderAgentInline(content: string): ReactNode {
  const tokenPattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(content)) !== null) {
    if (match.index > cursor) nodes.push(content.slice(cursor, match.index));
    if (match[1]) {
      nodes.push(<strong key={`strong-${match.index}`}>{match[1]}</strong>);
    } else {
      nodes.push(
        <a key={`link-${match.index}`} href={match[3]} target="_blank" rel="noreferrer">
          {match[2]}
        </a>,
      );
    }
    cursor = tokenPattern.lastIndex;
  }

  if (cursor < content.length) nodes.push(content.slice(cursor));
  return nodes;
}

function renderAgentAnswer(content: string) {
  const formatted = content
    .replace(/([^\n])\s+(?=\d+\.\s+\*\*)/g, "$1\n")
    .replace(/\s+-\s+(?=\*\*(?:Skor Aktivitas|Activity Score|Sumber|Source)\*\*)/gi, "\n  - ")
    .replace(/\s+-\s+(?=\[[^\]]+\]\(https?:\/\/)/g, "\n  - ");

  return (
    <div className="dn-chat-formatted">
      {formatted.split(/\n+/).map((line, index) => {
        const text = line.trim();
        if (!text) return null;

        const numberedItem = text.match(/^(\d+)\.\s+(.*)$/);
        if (numberedItem) {
          return (
            <div className="dn-chat-response-item" key={`item-${index}`}>
              <span>{numberedItem[1]}.</span>
              <p>{renderAgentInline(numberedItem[2])}</p>
            </div>
          );
        }

        const bulletItem = text.match(/^[-*]\s+(.*)$/);
        if (bulletItem) {
          return (
            <div className="dn-chat-response-subitem" key={`subitem-${index}`}>
              <span aria-hidden="true">•</span>
              <p>{renderAgentInline(bulletItem[1])}</p>
            </div>
          );
        }

        return <p key={`paragraph-${index}`}>{renderAgentInline(text)}</p>;
      })}
    </div>
  );
}

const messages = {
  id: {
    radar: "Radar",
    contentPlan: "Konten Plan",
    latestNews: "Berita Terbaru",
    chooseNews: "Pilih berita",
    refreshRadar: "Perbarui radar",
    refreshingRadar: "Memperbarui radar...",
    updatedAt: "Diperbarui",
    radarRefreshFailed: "Radar gagal diperbarui. Coba lagi.",
    activeRadar: "Radar aktif",
    radarTitleLead: "Apa yang sedang",
    radarTitleAccent: "ramai",
    radarTitleTail: "di Indonesia.",
    radarLead: "Topik yang naik dan berita terbaru dari puluhan sumber media, dalam satu layar.",
    seeSignals: "Lihat sinyal",
    selectNewsForContent: "Pilih berita untuk konten",
    activeSignals: "Sinyal aktif",
    mediaSources: "Sumber media",
    trackedNews: "Berita terpantau",
    mainSignals: "Sinyal utama",
    rank5to10: "Peringkat 5–10",
    score: "Skor",
    seeRelatedNews: "Lihat berita terkait",
    noHeadline: "Belum ada judul terpantau.",
    noSignals: "Belum ada sinyal radar yang tersedia.",
    askRadar: "Tanya Radar",
    answerFromActive: "Jawaban diambil dari topik yang sedang aktif.",
    questionLabel: "Pertanyaan tentang tren",
    questionPlaceholder: "Apa yang paling cepat naik hari ini?",
    chatEmptyTitle: "Mulai percakapan dengan Radar",
    chatEmptyHint: "Tanyakan tentang topik atau sinyal yang sedang ramai. Jawaban Radar akan muncul di sini.",
    chatYou: "Anda",
    chatRadar: "Radar",
    thinking: "Memikirkan...",
    ask: "Tanya",
    brandAd: "Brand Anda, di tengah tren.",
    advertise: "Pasang iklan di Darinol",
    latestBadge: "Pembaruan terkini",
    latestTitleLead: "Berita",
    latestTitleAccent: "terbaru",
    latestLead: "Artikel terbaru yang terhubung dengan sinyal aktif di radar Darinol.",
    latestToday: "Terbaru hari ini",
    allNews: "Lihat semua berita",
    makeBrief: "Jadikan brief konten",
    noTopicNews: "Belum ada berita yang terhubung dengan sinyal ini.",
    noLatestNews: "Belum ada berita terbaru yang tersedia.",
    planBadge: "Konten Plan",
    planTitleLead: "Dari berita jadi",
    planTitleAccent: "konten.",
    planLead: "Pilih berita, jelaskan kebutuhanmu, lalu buat satu brief konten siap pakai.",
    sourceStep: "1 · Berita pilihan dari Radar",
    selectedNews: "Berita pilihan",
    openSource: "Buka berita sumber",
    changeNews: "Ganti berita",
    removeSelection: "Hapus pilihan",
    needNews: "Brief dibuat dari berita yang kamu pilih di Radar. Pilih satu berita dulu agar angle, caption, dan hashtag sesuai dengan sumbernya.",
    backToRadar: "Kembali ke Radar",
    browseNews: "Lihat semua berita",
    specialBrief: "2 · Brief khusus",
    briefPlaceholder: "Ceritakan konten yang kamu mau. Contoh: video edukasi 30 detik untuk pemula, bahas dampak berita ini dengan bahasa sederhana.",
    platform: "3 · Platform",
    choosePlatform: "Pilih platform",
    moodHook: "4 · Rasa dan gaya hook",
    chooseEmotion: "Pilih emosi utama yang ingin terasa di konten.",
    hookApproach: "5 · Cara membuka konten",
    generatingBrief: "Menyusun brief...",
    generateBrief: "Buat brief konten",
    briefHeading: "Brief konten",
    copied: "Tersalin",
    sourceNews: "Sumber berita:",
    hook: "Hook pembuka",
    structure: "Struktur konten",
    caption: "Caption",
    hashtags: "Hashtag",
    cta: "CTA",
    copyBrief: "Salin brief",
    seoTitle: "Judul SEO",
    focusKeyword: "Kata kunci utama (saran AI)",
    searchIntent: "Maksud pencarian",
    metaDescription: "Meta description",
    seoOutline: "Kerangka artikel SEO",
    faqs: "Pertanyaan yang bisa dijawab artikel",
    seoLimit: "Saran SEO ini disusun dari berita pilihan, bukan data live SERP, volume pencarian, atau analisis kompetitor SE Ranking. Validasi kata kunci dan fakta sebelum publikasi.",
    planNote: "Brief hanya tersimpan di halaman ini. Salin hasilnya sebelum keluar atau memuat ulang.",
    copyFailed: "Tidak dapat menyalin brief. Periksa izin clipboard browser.",
    radarUnavailable: "Tidak dapat memuat radar. Coba muat ulang halaman.",
    agentUnavailable: "Radar belum bisa menjawab.",
    planUnavailable: "Brief konten belum bisa dibuat.",
    localeLabel: "Bahasa",
    emotions: {
      curious: "Penasaran",
      happy: "Senang / optimis",
      empathetic: "Sedih / empati",
      inspiring: "Inspiratif",
      surprised: "Terkejut",
      concerned: "Khawatir / waspada",
      calm: "Tenang / edukatif",
      humorous: "Humor / ringan",
      nostalgic: "Nostalgia",
      confident: "Percaya diri / tegas",
      reflective: "Reflektif",
      appreciative: "Apresiatif",
    },
    hooks: {
      question: "Pertanyaan",
      "curiosity-gap": "Bikin penasaran",
      story: "Cerita singkat",
      fact: "Fakta utama",
      contrast: "Kontras / mitos",
      direct: "Langsung ke solusi",
      statistic: "Angka penting",
      "bold-claim": "Pernyataan kuat",
      relatable: "Situasi yang dekat",
      "list-preview": "Bocoran isi / daftar",
    },
  },
  en: {
    radar: "Radar",
    contentPlan: "Content Plan",
    latestNews: "Latest News",
    chooseNews: "Choose news",
    refreshRadar: "Refresh radar",
    refreshingRadar: "Refreshing radar...",
    updatedAt: "Updated",
    radarRefreshFailed: "Radar refresh failed. Please try again.",
    activeRadar: "Radar is live",
    radarTitleLead: "What's",
    radarTitleAccent: "trending",
    radarTitleTail: "in Indonesia.",
    radarLead: "Trending topics and the latest stories from dozens of media sources, all in one place.",
    seeSignals: "Explore signals",
    selectNewsForContent: "Choose a story for content",
    activeSignals: "Active signals",
    mediaSources: "Media sources",
    trackedNews: "Stories tracked",
    mainSignals: "Top signals",
    rank5to10: "Ranked 5–10",
    score: "Score",
    seeRelatedNews: "View related stories",
    noHeadline: "No tracked headline yet.",
    noSignals: "No radar signals are available yet.",
    askRadar: "Ask Radar",
    answerFromActive: "Answers are based on currently active topics.",
    questionLabel: "Ask about trends",
    questionPlaceholder: "What's gaining traction fastest today?",
    chatEmptyTitle: "Start a conversation with Radar",
    chatEmptyHint: "Ask about a trending topic or signal. Radar's replies will appear here.",
    chatYou: "You",
    chatRadar: "Radar",
    thinking: "Thinking...",
    ask: "Ask",
    brandAd: "Your brand, where trends happen.",
    advertise: "Advertise with Darinol",
    latestBadge: "Latest updates",
    latestTitleLead: "The",
    latestTitleAccent: "latest news",
    latestLead: "The latest stories connected to active signals on Darinol Radar.",
    latestToday: "Latest stories",
    allNews: "View all stories",
    makeBrief: "Turn into a content brief",
    noTopicNews: "No stories are connected to this signal yet.",
    noLatestNews: "No latest stories are available yet.",
    planBadge: "Content Plan",
    planTitleLead: "Turn news into",
    planTitleAccent: "content.",
    planLead: "Choose a story, describe what you need, and generate a ready-to-use content brief.",
    sourceStep: "1 · Story selected from Radar",
    selectedNews: "Selected story",
    openSource: "Open original story",
    changeNews: "Change story",
    removeSelection: "Remove selection",
    needNews: "Your brief starts with a story selected from Radar. Choose a story first so the angle, caption, and hashtags stay grounded in its source.",
    backToRadar: "Back to Radar",
    browseNews: "Browse all stories",
    specialBrief: "2 · Your brief",
    briefPlaceholder: "Describe the content you want. Example: a 30-second beginner-friendly explainer video about this story, in simple language.",
    platform: "3 · Platform",
    choosePlatform: "Choose a platform",
    moodHook: "4 · Emotion and hook style",
    chooseEmotion: "Choose the main emotion you want your content to convey.",
    hookApproach: "5 · Opening style",
    generatingBrief: "Building your brief...",
    generateBrief: "Generate content brief",
    briefHeading: "Content brief",
    copied: "Copied",
    sourceNews: "Source story:",
    hook: "Opening hook",
    structure: "Content outline",
    caption: "Caption",
    hashtags: "Hashtags",
    cta: "CTA",
    copyBrief: "Copy brief",
    seoTitle: "SEO title",
    focusKeyword: "Suggested focus keyword",
    searchIntent: "Search intent",
    metaDescription: "Meta description",
    seoOutline: "SEO article outline",
    faqs: "Questions the article could answer",
    seoLimit: "These SEO suggestions are based on the selected story, not live SERP data, search volumes, or SE Ranking competitor analysis. Validate keywords and facts before publishing.",
    planNote: "This brief is held on this page only. Copy it before leaving or refreshing.",
    copyFailed: "Could not copy the brief. Check your browser clipboard permissions.",
    radarUnavailable: "Could not load radar. Try refreshing the page.",
    agentUnavailable: "Radar couldn't answer right now.",
    planUnavailable: "Couldn't create the content brief.",
    localeLabel: "Language",
    emotions: {
      curious: "Curious",
      happy: "Happy / optimistic",
      empathetic: "Sad / empathetic",
      inspiring: "Inspirational",
      surprised: "Surprised",
      concerned: "Concerned / alert",
      calm: "Calm / educational",
      humorous: "Humorous / light",
      nostalgic: "Nostalgic",
      confident: "Confident / assertive",
      reflective: "Reflective",
      appreciative: "Appreciative",
    },
    hooks: {
      question: "Question",
      "curiosity-gap": "Curiosity gap",
      story: "Short story",
      fact: "Key fact",
      contrast: "Contrast / myth",
      direct: "Straight to the point",
      statistic: "Key number",
      "bold-claim": "Strong statement",
      relatable: "Relatable situation",
      "list-preview": "List preview",
    },
  },
} as const;

type DarinolHomeProps = {
  initialPayload: TrendsPayload;
  initialSponsors: SponsorSlots;
};

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export default function DarinolHome({ initialPayload, initialSponsors }: DarinolHomeProps) {
  const [language, setLanguage] = useState<Language>("id");
  const t = messages[language];
  const [tab, setTab] = useState<"radar" | "berita" | "konten">("radar");
  const [topics, setTopics] = useState<Topic[]>(initialPayload.topics ?? []);
  const [loading, setLoading] = useState(!initialPayload.topics?.length);
  const [refreshing, setRefreshing] = useState(false);
  const refreshInFlight = useRef(false);
  const [updatedAt, setUpdatedAt] = useState(() => {
    const initialDate = new Date(initialPayload.updatedAt);
    return initialPayload.updatedAt && !Number.isNaN(initialDate.getTime()) ? initialDate : null;
  });
  const [loadError, setLoadError] = useState("");
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState("");
  const chatMessagesRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  const [contentRequest, setContentRequest] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [emotion, setEmotion] = useState<Emotion>("curious");
  const [hookStyle, setHookStyle] = useState<HookStyle>("question");
  const [selectedNewsTopicId, setSelectedNewsTopicId] = useState<string | null>(null);
  const [sourceArticle, setSourceArticle] = useState<{ topicId: string; topicName: string; article: TopicArticle } | null>(null);
  const [plan, setPlan] = useState<ContentBrief | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");
  const [copied, setCopied] = useState("");
  const [copyError, setCopyError] = useState("");

  const rankedTopics = useMemo(() => [...topics].sort((a, b) => b.score - a.score), [topics]);
  const topSignals = rankedTopics.slice(0, 4);
  const ranks = rankedTopics.slice(4, 10);
  const totalArticles = rankedTopics.reduce(
    (total, topic) => total + (topic.total_articles ?? topic.articles.length),
    0,
  );
  const totalSources = rankedTopics.reduce(
    (total, topic) => total + (topic.total_sources ?? new Set(topic.articles.map((article) => article.source)).size),
    0,
  );
  const latestArticles = useMemo(() => {
    const seen = new Set<string>();
    return rankedTopics
      .flatMap((topic) => topic.articles.map((article) => ({
        ...article,
        topicId: topic.id,
        topicName: topic.name,
      })))
      .filter((article) => {
        const key = article.url || `${article.source}-${article.title}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((left, right) => {
        const leftTime = left.publishedAt ? new Date(left.publishedAt).getTime() : 0;
        const rightTime = right.publishedAt ? new Date(right.publishedAt).getTime() : 0;
        return rightTime - leftTime;
      })
      .slice(0, 30);
  }, [rankedTopics]);
  const selectedNewsTopic = rankedTopics.find((topic) => topic.id === selectedNewsTopicId) ?? null;
  const visibleArticles: NewsItem[] = selectedNewsTopic
    ? selectedNewsTopic.articles.map((article) => ({
        ...article,
        topicId: selectedNewsTopic.id,
        topicName: selectedNewsTopic.name,
      }))
    : latestArticles;
  const updateTimestamp = useMemo(() => updatedAt?.toLocaleString(language === "id" ? "id-ID" : "en-US", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
  }) ?? null, [language, updatedAt]);
  const updateTime = useMemo(() => updatedAt?.toLocaleTimeString(language === "id" ? "id-ID" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
  }) ?? "—", [language, updatedAt]);
  useEffect(() => {
    const savedLanguage = window.localStorage.getItem("darinol-language");
    if (savedLanguage === "id" || savedLanguage === "en") setLanguage(savedLanguage);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("darinol-language", language);
    document.documentElement.lang = language;
    document.cookie = `darinol-language=${language}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }, [language]);

  useEffect(() => {
    const messagesElement = chatMessagesRef.current;
    if (!messagesElement) return;
    messagesElement.scrollTo({
      top: messagesElement.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [conversation, agentError, agentLoading]);

  useEffect(() => {
    const input = chatInputRef.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight + 2, 120)}px`;
  }, [question]);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>(".dn-root [data-scroll-reveal]"))
      .filter((element) => !element.classList.contains("dn-reveal-visible"));
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("dn-reveal-pending", "dn-reveal-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("dn-reveal-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

    targets.forEach((element) => {
      element.classList.add("dn-reveal-pending");
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [tab, topics, plan, selectedNewsTopicId]);

  const refreshRadar = useCallback(async () => {
    if (refreshInFlight.current) return;
    refreshInFlight.current = true;
    setRefreshing(true);
    setLoadError("");
    try {
      const response = await fetch("/api/trends?radar_type=news", { cache: "no-store" });
      if (!response.ok) throw new Error(`Radar refresh returned ${response.status}`);
      const payload = (await response.json()) as TrendsPayload;
      if (!Array.isArray(payload.topics) || payload.topics.length === 0) {
        throw new Error("Radar refresh returned no topics.");
      }
      setTopics(payload.topics);
      const responseDate = payload.updatedAt ? new Date(payload.updatedAt) : new Date();
      setUpdatedAt(Number.isNaN(responseDate.getTime()) ? new Date() : responseDate);
    } catch (error) {
      console.error("Could not refresh the news radar.", error);
      setLoadError(t.radarRefreshFailed);
    } finally {
      setLoading(false);
      setRefreshing(false);
      refreshInFlight.current = false;
    }
  }, [t.radarRefreshFailed]);

  useEffect(() => {
    void refreshRadar();
  }, [refreshRadar]);

  function go(nextTab: "radar" | "berita" | "konten") {
    setTab(nextTab);
    if (typeof window !== "undefined") {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      window.scrollTo({ top: 0, behavior });
    }
  }

  function showTopicNews(topicId: string) {
    setSelectedNewsTopicId(topicId);
    go("berita");
  }

  function createBriefFromArticle(item: NewsItem) {
    setSourceArticle({ topicId: item.topicId, topicName: item.topicName, article: item });
    setPlan(null);
    setPlanError("");
    go("konten");
  }

  async function askRadar(event: FormEvent) {
    event.preventDefault();
    const message = question.trim();
    if (!message || agentLoading) return;

    const history = conversation.slice(-8).map((item) => ({
      role: item.role,
      content: item.content.slice(-1200),
    }));
    setConversation((current) => [...current, { role: "user", content: message }]);
    setQuestion("");
    setAgentLoading(true);
    setAgentError("");

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, topics: rankedTopics.slice(0, 30), history, language }),
      });
      const payload = (await response.json()) as { answer?: string; error?: string };
      const answerText = payload.answer;
      if (!response.ok || !answerText) throw new Error(payload.error ?? t.agentUnavailable);
      setConversation((current) => [...current, { role: "assistant", content: answerText }]);
    } catch (error) {
      setAgentError(error instanceof Error ? error.message : t.agentUnavailable);
    } finally {
      setAgentLoading(false);
    }
  }

  async function generatePlan() {
    if (!sourceArticle || planLoading) return;
    setPlanLoading(true);
    setPlanError("");

    try {
      const article = {
        topicName: sourceArticle.topicName,
        title: sourceArticle.article.title,
        source: sourceArticle.article.source,
        url: sourceArticle.article.url,
        description: sourceArticle.article.description ?? null,
        publishedAt: sourceArticle.article.publishedAt,
      };
      const response = await fetch("/api/konten-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, article, contentRequest, emotion, hookStyle, language }),
      });
      const payload = (await response.json()) as { brief?: ContentBrief; error?: string };
      if (!response.ok || !payload.brief) throw new Error(payload.error ?? t.planUnavailable);
      setPlan(payload.brief);
    } catch (error) {
      setPlanError(error instanceof Error ? error.message : t.planUnavailable);
    } finally {
      setPlanLoading(false);
    }
  }

  useEffect(() => {
    setPlan(null);
  }, [contentRequest, emotion, hookStyle, platform, sourceArticle]);

  const briefOf = (item: ContentBrief) =>
    `${t.seoTitle}: ${item.seoTitle}\n${t.focusKeyword}: ${item.focusKeyword}\n${t.searchIntent}: ${item.searchIntent}\n${t.metaDescription}: ${item.metaDescription}\n${t.sourceNews} ${sourceArticle?.article.title ?? ""} (${sourceArticle?.article.source ?? ""})\n${language === "id" ? "Topik" : "Topic"}: ${sourceArticle?.topicName ?? ""}\n${language === "id" ? "Brief khusus" : "Creative brief"}: ${contentRequest}\n${language === "id" ? "Platform" : "Platform"}: ${platform}\n${t.hook}: ${item.hook}\n${t.structure}:\n${item.structure.map((line) => `- ${line}`).join("\n")}\n${t.seoOutline}:\n${item.seoOutline.map((line) => `- ${line}`).join("\n")}\n${t.faqs}:\n${item.faqs.map((faq) => `Q: ${faq.question}\nA: ${faq.answer}`).join("\n")}\n${t.caption}: ${item.caption}\n${t.hashtags}: ${item.hashtags.join(" ")}\n${t.cta}: ${item.cta}`;

  async function copy(key: string, text: string) {
    setCopyError("");
    if (await copyText(text)) {
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1800);
    } else {
      setCopyError(t.copyFailed);
    }
  }

  const tabs = (className: string) => (
    <nav className={className} aria-label={language === "id" ? "Navigasi utama" : "Main navigation"}>
      <button type="button" aria-current={tab === "radar" ? "page" : undefined} onClick={() => go("radar")}>
        {t.radar}
      </button>
      <button type="button" aria-current={tab === "berita" ? "page" : undefined} onClick={() => go("berita")}>
        {t.latestNews}
      </button>
      <button type="button" aria-current={tab === "konten" ? "page" : undefined} onClick={() => go("konten")}>
        {t.contentPlan}
      </button>
    </nav>
  );

  return (
    <div className="dn-root">
      <div className="dn-orb dn-orb-1" aria-hidden="true" />
      <div className="dn-orb dn-orb-2" aria-hidden="true" />
      <div className="dn-orb dn-orb-3" aria-hidden="true" />

      <div className="dn-layer">
        <header className="dn-glass dn-header">
          <div className={`dn-refresh-progress${loading || refreshing ? " is-active" : ""}`} aria-hidden="true">
            <span />
          </div>
          <div className="dn-wrap dn-header-in">
            <a className="dn-logo" href="/">Darinol<span className="dn-accent">.</span></a>
            {tabs("dn-tabs dn-tabs-top")}
            <div className="dn-header-actions">
              <div className="dn-update-stamp" aria-live="polite">
                <span>{t.updatedAt}</span>
                <time dateTime={updatedAt?.toISOString()} title={updateTimestamp ?? t.radarUnavailable}>{updateTime}</time>
              </div>
              <button
                type="button"
                className={`dn-btn dn-refresh-btn${refreshing ? " is-refreshing" : ""}`}
                onClick={() => void refreshRadar()}
                disabled={refreshing}
                aria-busy={refreshing}
                aria-label={refreshing ? t.refreshingRadar : t.refreshRadar}
                title={refreshing ? t.refreshingRadar : t.refreshRadar}
              >
                <span aria-hidden="true">↻</span>
              </button>
              <button type="button" className="dn-btn dn-btn-primary dn-btn-sm dn-choose-news" onClick={() => go("berita")}>
                {t.chooseNews}
              </button>
              <button type="button" className="dn-btn dn-lang-toggle" onClick={() => setLanguage(language === "id" ? "en" : "id")} aria-label={`${t.localeLabel}: ${language.toUpperCase()}`}>
                {language.toUpperCase()}
              </button>
            </div>
          </div>
        </header>

        <main className="dn-wrap dn-main dn-tab-view" key={tab} aria-busy={loading || refreshing}>
          {loadError ? <p className="dn-error dn-radar-error" role="alert">{loadError}</p> : null}
          {tab === "radar" ? (
            <>
              <section className="dn-hero" data-scroll-reveal>
                <p className="dn-glass dn-badge"><span className="dn-dot" />{t.activeRadar}</p>
                <h1>{t.radarTitleLead} <span className="dn-accent">{t.radarTitleAccent}</span> {t.radarTitleTail}</h1>
                <p className="dn-lead">{t.radarLead}</p>
                <div className="dn-actions">
                  <a className="dn-btn dn-btn-primary" href="#sinyal">{t.seeSignals}</a>
                  <button type="button" className="dn-btn dn-glass" onClick={() => go("berita")}>{t.selectNewsForContent}</button>
                </div>
              </section>

              <section className="dn-stats" data-scroll-reveal aria-label={language === "id" ? "Statistik radar" : "Radar statistics"}>
                {[
                  [String(rankedTopics.length), t.activeSignals],
                  [String(totalSources), t.mediaSources],
                  [String(totalArticles), t.trackedNews],
                ].map(([number, label]) => (
                  <div key={label} className="dn-glass dn-stat"><strong>{loading ? "—" : number}</strong><span>{label}</span></div>
                ))}
              </section>

              <section id="sinyal" className="dn-block">
                <h2 data-scroll-reveal>{t.mainSignals}</h2>
                {topSignals.length ? (
                  <div className="dn-grid dn-grid-signals">
                    {topSignals.map((topic, index) => (
                      <button key={topic.id} type="button" className="dn-glass dn-card dn-card-action" data-scroll-reveal onClick={() => showTopicNews(topic.id)} aria-label={`${t.seeRelatedNews} ${index + 1}: ${topic.name}`}>
                        <span className="dn-card-top">
                          <span className="dn-accent">#{index + 1} · {topic.category}</span>
                          <span className="dn-chip">{topic.culture_score ?? topic.score}</span>
                        </span>
                        <span className="dn-card-title">{topic.name}</span>
                        <span className="dn-muted dn-grow dn-card-headline">{topic.articles[0]?.title ?? topic.whyViral[0] ?? t.noHeadline}</span>
                        <span className="dn-bar"><span style={{ width: `${Math.max(0, Math.min(100, topic.culture_score ?? topic.score))}%` }} /></span>
                        <span className="dn-small">
                          {(topic.total_articles ?? topic.articles.length)} {language === "id" ? "berita" : "stories"} · {(topic.total_sources ?? new Set(topic.articles.map((article) => article.source)).size)} {language === "id" ? "sumber" : "sources"}
                        </span>
                        <span className="dn-card-cta">{t.seeRelatedNews} <span aria-hidden="true">→</span></span>
                      </button>
                    ))}
                  </div>
                ) : <p className="dn-small dn-note">{t.noSignals}</p>}
              </section>
              {ranks.length ? (
                <section className="dn-block">
                  <div className="dn-glass dn-list">
                    <div className="dn-list-head" data-scroll-reveal><span>{t.rank5to10}</span><span>{t.score}</span></div>
                    {ranks.map((topic, index) => (
                      <button key={topic.id} type="button" className="dn-row dn-row-action" data-scroll-reveal onClick={() => showTopicNews(topic.id)} aria-label={`${t.seeRelatedNews} ${index + 5}: ${topic.name}`}>
                        <b className="dn-accent">{index + 5}</b>
                        <span className="dn-row-name">{topic.name}</span>
                        <span className="dn-small dn-row-cat">{topic.category}</span>
                        <b className="dn-row-score">{topic.culture_score ?? topic.score}</b>
                        <span className="dn-row-cta" aria-hidden="true">→</span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              <section id="tanya" className="dn-glass dn-panel dn-chat-panel" data-scroll-reveal>
                <h2>{t.askRadar}</h2>
                <p className="dn-muted">{t.answerFromActive}</p>
                <div className="dn-chat-window">
                  <div className="dn-chat-header">
                    <span className="dn-chat-avatar" aria-hidden="true">D</span>
                    <div className="dn-chat-identity">
                      <strong>Darinol Radar</strong>
                    </div>
                    <span className="dn-chat-live"><i aria-hidden="true" />{t.activeRadar}</span>
                  </div>

                  <div ref={chatMessagesRef} className="dn-chat-messages" role="log" aria-label={t.askRadar} aria-live="polite">
                    {conversation.length === 0 ? (
                      <div className="dn-chat-empty">
                        <span className="dn-chat-empty-icon" aria-hidden="true">✦</span>
                        <strong>{t.chatEmptyTitle}</strong>
                        <p>{t.chatEmptyHint}</p>
                      </div>
                    ) : null}

                    {conversation.map((message, index) => (
                      <div className={`dn-chat-message dn-chat-message-${message.role}`} key={`${message.role}-${index}`}>
                        {message.role === "assistant" ? <span className="dn-chat-avatar dn-chat-message-avatar" aria-hidden="true">D</span> : null}
                        <div className="dn-chat-bubble">
                          <span className="dn-chat-sender">{message.role === "user" ? t.chatYou : t.chatRadar}</span>
                          <div className="dn-chat-message-content">{renderAgentAnswer(message.content)}</div>
                        </div>
                      </div>
                    ))}

                    {agentLoading ? (
                      <div className="dn-chat-message dn-chat-message-assistant" role="status">
                        <span className="dn-chat-avatar dn-chat-message-avatar" aria-hidden="true">D</span>
                        <div className="dn-chat-bubble dn-chat-typing">
                          <span className="dn-chat-sender">{t.chatRadar}</span>
                          <p><span className="dn-chat-typing-dots" aria-hidden="true">•••</span>{t.thinking}</p>
                        </div>
                      </div>
                    ) : null}

                    {agentError ? (
                      <div className="dn-chat-message dn-chat-message-assistant" role="alert">
                        <span className="dn-chat-avatar dn-chat-message-avatar" aria-hidden="true">!</span>
                        <div className="dn-chat-bubble dn-chat-error">{agentError}</div>
                      </div>
                    ) : null}
                  </div>

                  <div className="dn-chat-compose-area">
                    <form className="dn-chat-composer" onSubmit={askRadar}>
                      <label htmlFor="dn-q" className="dn-sr">{t.questionLabel}</label>
                      <textarea
                        id="dn-q"
                        ref={chatInputRef}
                        rows={1}
                        value={question}
                        onChange={(event) => setQuestion(event.target.value.slice(0, 600))}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                            event.preventDefault();
                            event.currentTarget.form?.requestSubmit();
                          }
                        }}
                        placeholder={t.questionPlaceholder}
                      />
                      <button type="submit" className="dn-btn dn-btn-primary" disabled={agentLoading || !question.trim()} aria-label={agentLoading ? t.thinking : t.ask}>
                        {agentLoading ? <span className="dn-chat-send-loading" aria-hidden="true" /> : <span aria-hidden="true">↑</span>}
                      </button>
                    </form>
                  </div>
                </div>
              </section>

              <section className="dn-glass dn-ad" data-scroll-reveal>
                <span>{t.brandAd}</span>
                <a className="dn-accent" href="/pasang-iklan">{t.advertise}</a>
              </section>
            </>
          ) : tab === "berita" ? (
            <>
              <section className="dn-hero dn-hero-sm" data-scroll-reveal>
                <p className="dn-glass dn-badge"><span className="dn-dot" />{t.latestBadge}</p>
                <h1>{t.latestTitleLead} <span className="dn-accent">{t.latestTitleAccent}</span>.</h1>
                <p className="dn-lead">{t.latestLead}</p>
              </section>

              <section id="berita" className="dn-block dn-latest" aria-label={language === "id" ? "Daftar berita terbaru" : "Latest news list"}>
                <div className="dn-news-heading" data-scroll-reveal>
                  <h2>{selectedNewsTopic ? `${t.latestNews}: ${selectedNewsTopic.name}` : t.latestToday}</h2>
                  {selectedNewsTopic ? <button type="button" className="dn-news-reset" onClick={() => setSelectedNewsTopicId(null)}>{t.allNews}</button> : null}
                </div>
                {visibleArticles.length ? (
                  <div className="dn-glass dn-news-list">
                    {visibleArticles.map((article) => (
                      <article key={`${article.topicId}-${article.url || `${article.source}-${article.title}`}`} className="dn-news-row" data-scroll-reveal>
                        <div className="dn-news-meta">
                          <span className="dn-accent">{article.topicName}</span>
                          {article.source ? <span>{article.source}</span> : null}
                          {article.publishedAt ? (
                            <time dateTime={article.publishedAt}>
                              {new Date(article.publishedAt).toLocaleString(language === "id" ? "id-ID" : "en-US", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </time>
                          ) : null}
                        </div>
                        <div className="dn-news-content">
                          {article.url ? (
                            <a href={articleSummaryHref(article)} target={article.slug ? undefined : "_blank"} rel={article.slug ? undefined : "noopener noreferrer"}>
                              <h3>{article.title}</h3>
                              {article.description ? <p>{article.description}</p> : null}
                            </a>
                          ) : (
                            <div>
                              <h3>{article.title}</h3>
                              {article.description ? <p>{article.description}</p> : null}
                            </div>
                          )}
                          <button type="button" className="dn-news-brief" onClick={() => createBriefFromArticle(article)}>{t.makeBrief} <span aria-hidden="true">→</span></button>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="dn-small dn-note">{selectedNewsTopic ? t.noTopicNews : t.noLatestNews}</p>
                )}
              </section>
            </>
          ) : (
            <>
              <section className="dn-hero dn-hero-sm" data-scroll-reveal>
                <p className="dn-glass dn-badge"><span className="dn-dot" />{t.planBadge}</p>
                <h1>{t.planTitleLead} <span className="dn-accent">{t.planTitleAccent}</span></h1>
                <p className="dn-lead">{t.planLead}</p>
              </section>

              <div className="dn-brief-layout">
                <section className="dn-glass dn-brief-step dn-brief-source" data-scroll-reveal>
                  <h2 className="dn-step-title">{t.sourceStep}</h2>
                  {sourceArticle ? (
                    <div className="dn-source-brief">
                      <span className="dn-accent">{sourceArticle.article.source || t.selectedNews} · {sourceArticle.topicName}</span>
                      <strong>{sourceArticle.article.title}</strong>
                      {sourceArticle.article.description ? <p>{sourceArticle.article.description}</p> : null}
                      {sourceArticle.article.url ? <a className="dn-source-link" href={sourceArticle.article.url} target="_blank" rel="noopener noreferrer">{t.openSource} ↗</a> : null}
                      <div className="dn-source-actions">
                        <button type="button" className="dn-news-reset" onClick={() => { setSelectedNewsTopicId(sourceArticle.topicId); go("berita"); }}>{t.changeNews}</button>
                        <button type="button" className="dn-news-reset" onClick={() => { setSourceArticle(null); setPlan(null); }}>{t.removeSelection}</button>
                      </div>
                    </div>
                  ) : (
                    <div className="dn-source-empty">
                      <span className="dn-small">{t.needNews}</span>
                      <div className="dn-source-actions">
                        <button type="button" className="dn-news-reset" onClick={() => go("radar")}>{t.backToRadar} <span aria-hidden="true">→</span></button>
                        <button type="button" className="dn-news-reset" onClick={() => { setSelectedNewsTopicId(null); go("berita"); }}>{t.browseNews} <span aria-hidden="true">→</span></button>
                      </div>
                    </div>
                  )}
                </section>

                <section className="dn-glass dn-brief-step dn-brief-request" data-scroll-reveal>
                  <label className="dn-step-title" htmlFor="dn-content-request">{t.specialBrief}</label>
                  <textarea
                    id="dn-content-request"
                    className="dn-content-request"
                    value={contentRequest}
                    onChange={(event) => setContentRequest(event.target.value.slice(0, 1000))}
                    placeholder={t.briefPlaceholder}
                    rows={4}
                    maxLength={1000}
                  />
                  <span className="dn-input-count">{contentRequest.length}/1000</span>
                </section>

                <section className="dn-glass dn-brief-step dn-brief-platform" data-scroll-reveal>
                  <h2 className="dn-step-title">{t.platform}</h2>
                  <div className="dn-pills dn-platform-pills" role="group" aria-label={t.choosePlatform}>
                    {platformOptions.map((name) => (
                      <button key={name} type="button" className="dn-pill dn-platform-pill" aria-pressed={platform === name} onClick={() => setPlatform(name)}>{name}</button>
                    ))}
                  </div>
                </section>

                <section className="dn-glass dn-brief-step dn-brief-emotion" data-scroll-reveal>
                  <h2 className="dn-step-title">{t.moodHook}</h2>
                  <span className="dn-field-caption">{t.chooseEmotion}</span>
                  <div className="dn-pills dn-choice-pills" role="group" aria-label={t.chooseEmotion}>
                    {emotionOptions.map((item) => (
                      <button key={item} type="button" className="dn-pill" aria-pressed={emotion === item} onClick={() => setEmotion(item)}>{t.emotions[item]}</button>
                    ))}
                  </div>
                </section>

                <section className="dn-glass dn-brief-step dn-brief-opening" data-scroll-reveal>
                  <h2 className="dn-step-title">{t.hookApproach}</h2>
                  <div className="dn-pills dn-choice-pills" role="group" aria-label={t.hookApproach}>
                    {hookStyleOptions.map((item) => (
                      <button key={item} type="button" className="dn-pill" aria-pressed={hookStyle === item} onClick={() => setHookStyle(item)}>{t.hooks[item]}</button>
                    ))}
                  </div>
                </section>

                <button type="button" className="dn-btn dn-btn-primary dn-plan-generate" onClick={generatePlan} disabled={!sourceArticle || !contentRequest.trim() || planLoading} aria-busy={planLoading}>
                  {planLoading ? (
                    <>
                      <span className="dn-plan-spinner" aria-hidden="true" />
                      <span>{t.generatingBrief}</span>
                    </>
                  ) : t.generateBrief}
                </button>
              </div>

              {planError ? <p className="dn-error dn-plan-error" role="alert">{planError}</p> : null}

              <div className="dn-plan-head dn-plan-output-head" data-scroll-reveal>
                <h2>{t.briefHeading}{sourceArticle ? ` · ${sourceArticle.topicName}` : ""}</h2>
              </div>
              {plan ? (
                <article className="dn-glass dn-card dn-brief-result" data-scroll-reveal>
                  <div className="dn-card-top"><span className="dn-accent">{t.seoTitle}</span><span className="dn-chip">{plan.format}</span></div>
                  <h3 className="dn-h3-sm">{plan.seoTitle}</h3>
                  {sourceArticle ? <p className="dn-small">{t.sourceNews} {sourceArticle.article.title}{sourceArticle.article.url ? <a className="dn-source-link-inline" href={sourceArticle.article.url} target="_blank" rel="noopener noreferrer"> {t.openSource} ↗</a> : null}</p> : null}
                  <div className="dn-brief-seo-grid">
                    <div><p className="dn-label dn-tight">{t.focusKeyword}</p><p className="dn-small">{plan.focusKeyword}</p></div>
                    <div><p className="dn-label dn-tight">{t.searchIntent}</p><p className="dn-small">{plan.searchIntent}</p></div>
                    <div className="dn-brief-meta"><p className="dn-label dn-tight">{t.metaDescription}</p><p className="dn-small">{plan.metaDescription}</p></div>
                  </div>
                  <p className="dn-label dn-tight">{t.hook}</p>
                  <p className="dn-hook">{plan.hook}</p>
                  <p className="dn-label dn-tight">{t.structure}</p>
                  <ol className="dn-content-structure">
                    {plan.structure.map((line, index) => <li key={`social-outline-${index}`}>{line}</li>)}
                  </ol>
                  <p className="dn-label dn-tight">{t.seoOutline}</p>
                  <ol className="dn-content-structure">
                    {plan.seoOutline.map((line, index) => <li key={`seo-outline-${index}`}>{line}</li>)}
                  </ol>
                  <p className="dn-label dn-tight">{t.faqs}</p>
                  <div className="dn-brief-faqs">
                    {plan.faqs.map((faq, index) => <div key={`faq-${index}`}><strong>{faq.question}</strong><p className="dn-small">{faq.answer}</p></div>)}
                  </div>
                  <p className="dn-label dn-tight">{t.caption}</p>
                  <p className="dn-small dn-caption">{plan.caption}</p>
                  <p className="dn-label dn-tight">{t.hashtags}</p>
                  <p className="dn-small dn-caption">{plan.hashtags.join(" ")}</p>
                  <p className="dn-small"><strong>{t.cta}:</strong> {plan.cta}</p>
                  <p className="dn-small dn-seo-limit">{t.seoLimit}</p>
                  <button type="button" className="dn-btn dn-btn-primary dn-copy" onClick={() => copy("brief", briefOf(plan))} aria-live="polite">
                    {copied === "brief" ? t.copied : t.copyBrief}
                  </button>
                </article>
              ) : null}
              {copyError ? <p className="dn-error" role="alert">{copyError}</p> : null}
              <p className="dn-small dn-note">{t.planNote}</p>
            </>
          )}
        </main>

        <footer className="dn-wrap dn-footer">
          <span>© Darinol</span>
          <span>{language === "id" ? "Radar tren dan berita terbaru" : "Trend radar and latest news"}</span>
          <nav className="flex flex-wrap gap-4" aria-label={language === "id" ? "Informasi Darinol" : "About Darinol"}>
            <a className="text-darinol-primary hover:underline" href="/tentang">{language === "id" ? "Tentang Darinol" : "About Darinol"}</a>
            <a className="text-darinol-primary hover:underline" href="https://www.instagram.com/darinol.online/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a className="text-darinol-primary hover:underline" href="https://www.tiktok.com/@darinol.online" target="_blank" rel="noopener noreferrer">TikTok</a>
          </nav>
        </footer>
      </div>

      {tabs("dn-glass dn-tabs dn-tabs-bottom")}
    </div>
  );
}
