"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Send, X, Loader2, Mic, Square, MessageCircleQuestion } from "lucide-react";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { useLanguage } from "@/lib/i18n/language-context";
import type { LanguageCode } from "@/lib/i18n/translations";
import { isPortalPath } from "@/lib/portal-path";

// "Ask us anything" chat for visitors, backed by
// src/app/api/assistant/route.ts. The conversation is kept in
// sessionStorage, so it survives page navigation within a visit but
// isn't stored anywhere else. A round button at the side of the page opens
// it, and so can the phone menu and some pages, with openAssistant().

const OPEN_EVENT = "nobs-open-assistant";

// On these the round button would lie over the fields.
const NO_CIRCLE = ["/login", "/signup", "/forgot-password", "/reset-password", "/pay/"];

/** Opens the chat from anywhere, and asks the question if one is given. */
export function openAssistant(question?: string) {
  window.dispatchEvent(new CustomEvent<string | undefined>(OPEN_EVENT, { detail: question }));
}

// The first things people ask, so nobody faces an empty box.
export const ASSISTANT_STARTERS = ["Which package fits my business?", "How long will it take?", "How do payments work?"];

type ChatMessage = { role: "user" | "assistant"; content: string };

// BCP-47 locale tags for SpeechRecognition — the UI's own short codes
// (src/lib/i18n/translations.ts) aren't valid `lang` values on their own.
const SPEECH_LOCALE: Record<LanguageCode, string> = {
  en: "en-US",
  fr: "fr-FR",
  es: "es-ES",
  pt: "pt-BR",
  ar: "ar-SA",
  zh: "zh-CN",
};

const STORAGE_KEY = "nobs_assistant_chat";
// Matches the API's own limits (MAX_MESSAGES / MAX_MESSAGE_CHARS) so the
// request never gets rejected for length.
const MAX_HISTORY = 40;
const MAX_CHARS = 2000;

function loadHistory(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

// The most recent MAX_HISTORY messages, starting on a visitor message
// (the API requires the conversation to start with one).
function trimHistory(messages: ChatMessage[]): ChatMessage[] {
  const recent = messages.slice(-MAX_HISTORY);
  return recent[0]?.role === "assistant" ? recent.slice(1) : recent;
}

// The assistant is told to reply in plain text, but strip any markdown
// emphasis markers that slip through so they don't show as raw asterisks.
function cleanReply(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/__(.+?)__/g, "$1");
}

// Replies can contain links to /booking, /pricing etc. Render URLs as
// links and everything else as plain text (never as HTML). Written to be
// forgiving about how the model writes an address: with or without
// https://, with or without www, and with a full stop or comma right
// after it (the punctuation stays outside the link). Links to this site
// always go to the page on the current host, so one that was typed as
// the bare domain still works.
const LINK_PATTERN = /((?:https?:\/\/)?(?:www\.)?nobs-agent\.site(?:\/[^\s)]*)?|https?:\/\/[^\s)]+)/gi;
const TRAILING_PUNCTUATION = /[.,;:!?'"\]]+$/;

function Linkified({ text }: { text: string }) {
  const parts = text.split(LINK_PATTERN);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return <span key={i}>{part}</span>;
        const trailing = part.match(TRAILING_PUNCTUATION)?.[0] ?? "";
        const url = trailing ? part.slice(0, -trailing.length) : part;
        const own = url.match(/^(?:https?:\/\/)?(?:www\.)?nobs-agent\.site(\/[^\s]*)?$/i);
        const href = own ? own[1] || "/" : url;
        return (
          <span key={i}>
            <a
              href={href}
              className="font-semibold underline underline-offset-2"
              target={own ? undefined : "_blank"}
              rel="noopener noreferrer"
            >
              {url.replace(/^https?:\/\/(www\.)?/i, "")}
            </a>
            {trailing}
          </span>
        );
      })}
    </>
  );
}

export function SiteAssistant() {
  const { t, tx, language } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const [loaded, setLoaded] = useState(false);

  // Voice input via the browser's own speech recognition — Chrome, Edge
  // and Safari support it (Safari and most others only under the
  // `webkit`-prefixed constructor), Firefox doesn't. Feature-detected
  // after mount (not during render) so server and client markup match;
  // the mic button simply doesn't render where it's unsupported.
  const [micSupported, setMicSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMicSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending, open]);

  // Kept in a ref so the listener below is added once and still always sees
  // the latest messages.
  const onOpen = useRef<(question?: string) => void>(() => {});
  useEffect(() => {
    onOpen.current = (question) => {
      // Restore this visit's earlier conversation the first time it opens.
      const history = loaded ? messages : loadHistory();
      if (!loaded) {
        setMessages(history);
        setLoaded(true);
      }
      setOpen(true);
      if (question) void send(undefined, question, history);
    };
  });
  useEffect(() => {
    const listener = (e: Event) => onOpen.current((e as CustomEvent<string | undefined>).detail);
    window.addEventListener(OPEN_EVENT, listener);
    return () => window.removeEventListener(OPEN_EVENT, listener);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function updateMessages(next: ChatMessage[]) {
    setMessages(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable (private mode etc.) — the chat still works.
    }
  }

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // `overrideText` lets the mic flow send the just-transcribed phrase
  // straight away without waiting on the `input` state update (which
  // wouldn't be visible yet in this same tick).
  async function send(e?: FormEvent, overrideText?: string, history = messages) {
    e?.preventDefault();
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    const next = [...history, { role: "user" as const, content: text.slice(0, MAX_CHARS) }];
    updateMessages(next);
    setInput("");
    setError(null);
    setSending(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: trimHistory(next) }),
      });
      // Errors (rate limit, invalid request) come back as JSON with a
      // non-200 status; a normal reply is streamed as plain text.
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        setError(typeof data?.error === "string" ? tx(data.error) : t("assistant_error"));
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        // Show the reply growing as it arrives (not saved until complete).
        setMessages([...next, { role: "assistant", content: cleanReply(reply) }]);
        setSending(false);
      }
      reply = cleanReply(reply + decoder.decode());
      updateMessages([...next, { role: "assistant", content: reply || t("assistant_error") }]);
    } catch {
      setError(t("assistant_error"));
    } finally {
      setSending(false);
    }
  }

  // Tap the mic, say the question, get an answer — no typing required.
  // `continuous: false` makes the browser end recognition itself on a
  // pause after speech, which is when the final result (and this
  // handler's auto-send) fires; tapping the mic again while listening
  // stops it early via the same `onend`/cleanup path.
  function startListening() {
    const SpeechRecognitionCtor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor || sending) return;

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = SPEECH_LOCALE[language];
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalTranscript += result[0].transcript;
        else interimTranscript += result[0].transcript;
      }
      if (finalTranscript) {
        recognition.stop();
        void send(undefined, finalTranscript);
      } else {
        setInput(interimTranscript);
      }
    };
    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "permission-denied") {
        setError(t("assistant_mic_blocked"));
      }
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setError(null);
    setListening(true);
    recognition.start();
  }

  function stopListening() {
    recognitionRef.current?.stop();
  }

  // Leaving the page (or closing the panel) mid-sentence shouldn't leave
  // the mic listening in the background.
  useEffect(() => () => recognitionRef.current?.abort(), []);

  if (!open) {
    // The signed-in areas have their own messages.
    if (isPortalPath(pathname) || NO_CIRCLE.some((path) => pathname.startsWith(path))) return null;
    return (
      <button
        type="button"
        onClick={() => openAssistant()}
        aria-label={tx("Ask our assistant")}
        title={tx("Ask our assistant")}
        aria-haspopup="dialog"
        className="fixed end-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-brand bg-action text-on-action shadow-lg shadow-brand/30 transition hover:bg-action-soft lg:end-6 lg:bottom-6 lg:h-16 lg:w-16 print:hidden"
      >
        <MessageCircleQuestion size={28} />
        <span className="absolute end-0.5 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-brand bg-signal" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label={t("assistant_title")}
      className="fixed inset-x-3 bottom-3 z-50 flex max-h-[82dvh] flex-col overflow-hidden rounded-2xl border border-line bg-page shadow-2xl shadow-brand/30 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:h-[36rem] sm:w-[25rem]"
    >
      <div className="on-brand flex items-start justify-between gap-3 py-4 ps-5 pe-3">
        <div>
          <p className="text-lg font-bold">{t("assistant_title")}</p>
          <p className="mt-0.5 text-sm text-muted">{t("assistant_subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t("assistant_close")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-field-strong"
        >
          <X size={20} />
        </button>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        <div className="max-w-[88%] rounded-2xl rounded-ss-sm bg-field-strong px-4 py-3">
          {t("assistant_greeting")}
        </div>
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {ASSISTANT_STARTERS.map((question) => (
              <button
                key={question}
                type="button"
                className="chip whitespace-normal py-2 text-start text-sm"
                onClick={() => void send(undefined, tx(question))}
              >
                {tx(question)}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 ${
              m.role === "user"
                ? "ms-auto w-fit rounded-se-sm bg-brand text-on-brand dark:bg-lilac dark:text-on-lilac"
                : "rounded-ss-sm bg-field-strong"
            }`}
          >
            {m.role === "assistant" ? <Linkified text={m.content} /> : m.content}
          </div>
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-sm text-muted">
            <Loader2 size={16} className="animate-spin" />
            {t("assistant_thinking")}
          </div>
        )}
        {error && (
          <div className="text-sm">
            <p className="text-bad">{error}</p>
            <WhatsAppLink className="link mt-1 inline-flex min-h-11 items-center gap-2" iconSize={18} />
          </div>
        )}
      </div>

      <form onSubmit={send} className="border-t border-line p-3">
        <div className="flex items-end gap-2">
          <label htmlFor="site-assistant-input" className="sr-only">
            {t("assistant_placeholder")}
          </label>
          <textarea
            id="site-assistant-input"
            ref={inputRef}
            rows={1}
            maxLength={MAX_CHARS}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            placeholder={listening ? t("assistant_mic_listening") : t("assistant_placeholder")}
            className="input max-h-32 min-h-12 flex-1 resize-none text-base"
          />
          {micSupported && (
            <button
              type="button"
              onClick={listening ? stopListening : startListening}
              disabled={sending}
              aria-label={listening ? t("assistant_mic_listening") : t("assistant_mic_start")}
              title={listening ? t("assistant_mic_listening") : t("assistant_mic_start")}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition disabled:opacity-40 ${
                listening ? "bg-bad text-page" : "bg-field-strong"
              }`}
            >
              {listening ? <Square size={18} /> : <Mic size={18} />}
            </button>
          )}
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label={t("assistant_send")}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-action text-on-action transition hover:bg-action-soft disabled:opacity-40"
          >
            <Send size={18} className="rtl:-scale-x-100" />
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">{t("assistant_note")}</p>
        {!error && <WhatsAppLink className="link mt-1 inline-flex min-h-11 items-center gap-2 text-sm" iconSize={16} />}
      </form>
    </div>
  );
}
