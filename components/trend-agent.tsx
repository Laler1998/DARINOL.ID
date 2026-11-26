"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CloseIcon } from "./icons";
import { copy, type Language } from "@/lib/copy";
import type { Topic } from "@/lib/types";

type AgentMessage = {
  role: "user" | "assistant";
  content: string;
  toolsUsed?: string[];
};

export function TrendAgent({ topics, language, open, onOpenChange }: { topics: Topic[]; language: Language; open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = copy[language];
  const quickPrompts = [t.agentPromptFast, t.agentPromptWhy, t.agentPromptAngle, t.agentPromptBrief];
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function askAgent(event: FormEvent) {
    event.preventDefault();
    const question = message.trim();
    if (!question || loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, topics: topics.slice(0, 30), history: messages.slice(-8) }),
      });
      const payload = (await response.json()) as { answer?: string; error?: string; toolsUsed?: string[] };
      const answer = payload.answer;

      if (!response.ok || !answer) {
        throw new Error(payload.error ?? t.agentError);
      }

      const newMessages: AgentMessage[] = [
        { role: "user", content: question },
        { role: "assistant", content: answer, toolsUsed: payload.toolsUsed ?? [] },
      ];
      setMessages((current) => [...current, ...newMessages].slice(-16));
      setMessage("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.agentError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside className="trend-agent-root" aria-label={t.agentLabel}>
      <dialog
        ref={dialogRef}
        className="trend-agent-dialog"
        aria-labelledby="trend-agent-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onOpenChange(false);
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          onOpenChange(false);
        }}
        onClose={() => onOpenChange(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) onOpenChange(false);
        }}
      >
        <div className="trend-agent-panel">
          <header className="trend-agent-header">
            <div>
              <p>{t.agentLabel}</p>
              <h2 id="trend-agent-title">{t.agentTitle}</h2>
              <span>{t.agentDescription}</span>
            </div>
            <button type="button" autoFocus onClick={() => onOpenChange(false)} aria-label={t.agentClose}>
              <CloseIcon />
            </button>
          </header>

          <div className="trend-agent-content">
            {!messages.length && !error ? (
              <div>
                <p className="trend-agent-section-title">{t.agentQuickStart}</p>
                <div className="trend-agent-prompts">
                  {quickPrompts.map((prompt) => (
                    <button key={prompt} type="button" onClick={() => setMessage(prompt)}>{prompt}</button>
                  ))}
                </div>
              </div>
            ) : null}
            {messages.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`trend-agent-turn trend-agent-turn--${item.role}`}>
                <span>{item.role === "user" ? t.agentYou : t.agentName}</span>
                <div className={item.role === "assistant" ? "trend-agent-answer" : "trend-agent-user-message"}>
                  {item.content}
                  {item.toolsUsed?.length ? (
                    <p className="trend-agent-tool-note">
                      {t.agentToolsUsed} {item.toolsUsed.map((name) => {
                        if (name === "getRadarSnapshot") return t.agentToolSnapshot;
                        if (name === "searchRadarTopics") return t.agentToolSearch;
                        if (name === "inspectRadarTopic") return t.agentToolEvidence;
                        return name;
                      }).join(", ")}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}
            {loading ? <div className="trend-agent-message" aria-live="polite">{t.agentLoading}</div> : null}
            {error ? <div className="trend-agent-error" role="alert">{error}</div> : null}
          </div>

          <form onSubmit={askAgent} className="trend-agent-form">
            <label className="sr-only" htmlFor="trend-agent-message">{t.agentLabel}</label>
            <div>
              <textarea id="trend-agent-message" value={message} onChange={(event) => setMessage(event.target.value.slice(0, 600))} placeholder={t.agentPlaceholder} rows={2} />
              <button type="submit" disabled={!message.trim() || loading}>{loading ? t.agentSending : t.agentSend}</button>
            </div>
            <p>{t.agentFooter}</p>
          </form>
        </div>
      </dialog>

    </aside>
  );
}
