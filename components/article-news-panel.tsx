"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function ArticleNewsPanel({ children }: { children: ReactNode }) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const summaryCard = document.querySelector<HTMLElement>(".dn-article-card");
    const panel = panelRef.current;
    if (!summaryCard || !panel) return;

    const syncHeight = () => {
      const height = summaryCard.getBoundingClientRect().height;
      if (height > 0) {
        panel.style.height = `${height}px`;
        panel.style.maxHeight = "none";
      }
    };

    syncHeight();
    const observer = new ResizeObserver(syncHeight);
    observer.observe(summaryCard);

    return () => {
      observer.disconnect();
      panel.style.removeProperty("height");
      panel.style.removeProperty("max-height");
    };
  }, []);

  return (
    <aside ref={panelRef} className="dn-article-aside" aria-label="Berita lainnya">
      {children}
    </aside>
  );
}
