/**
 * Rafi9i — Rafi AI Agent Chat Interface
 * Space parity (rafi9i-space AgentPage): rf-focus stage column, header
 * row, min-h-[52vh] chat, composer under a hairline. The underlying
 * agent logic (quiz / challenge / analysis / fields / ask / locked)
 * is unchanged; rich payloads render inside the Rafi bubble.
 */
"use client";

import { useState, useRef, useEffect, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { Send, Loader2, Brain, CheckCircle2, XCircle, RotateCcw, Crown } from "lucide-react";
import {
  generateAgentResponse,
  isFreeAgentRequest,
  type ChatMessage,
  type QuizData,
  type ChallengeData,
  type AnalysisData,
  type FieldData,
  type AskData,
  type StudentProfile,
} from "@/lib/rafi-agent";
import { useI18n } from "@/lib/i18n";
import { usePremium } from "@/lib/premium";
import { RF } from "@/components/design/space";
import RafiFox from "@/components/mascot/RafiFox";
import RafiLogo from "@/components/ui/RafiLogo";

/** Space `pick(locale, fr, en, ar)` for strings with no dictionary key. */
function pick(locale: string, fr: string, en: string, ar: string) {
  return locale === "ar" ? ar : locale === "en" ? en : fr;
}

// ─────────────────────────────────────────────────────────────────────────────
// Rich payloads, rendered flat inside the Rafi bubble (no nested cards)
// ─────────────────────────────────────────────────────────────────────────────

function QuizCard({ data }: { data: QuizData }) {
  const { t } = useI18n();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);

  const q = data.questions[current];
  const total = data.questions.length;

  const handleSelect = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    const correct = i === q.correctIndex;
    if (correct) setScore((s) => s + 1);
    setAnswers((a) => [...a, i]);
  };

  const handleNext = () => {
    if (current + 1 < total) {
      setCurrent((c) => c + 1);
      setSelected(null);
    } else {
      setDone(true);
    }
  };

  const handleReset = () => {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setDone(false);
    setAnswers([]);
  };

  if (done) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div>
            <p className="font-bold">{t("ai.quiz.done")}</p>
            <p className="text-sm opacity-70">{score}/{total} {t("ai.quiz.score")}</p>
          </div>
          <div className="ms-auto text-3xl font-black text-orange-700 dark:text-orange-400">{pct}%</div>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
          <div className="h-full rounded-full bg-orange-500 transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
        <button onClick={handleReset} className="flex items-center gap-1.5 text-xs font-semibold text-orange-700 hover:text-orange-800 dark:text-orange-400 dark:hover:text-orange-300">
          <RotateCcw className="h-3 w-3" aria-hidden /> {t("ai.quiz.retry")}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400">{q.field}</span>
        <span className="text-xs opacity-70">{current + 1}/{total}</span>
      </div>
      <div className="h-1.5 rounded-full bg-foreground/10">
        <div className="h-full rounded-full bg-orange-500 transition-all" style={{ width: `${(current / total) * 100}%` }} />
      </div>
      <p className="text-sm font-semibold leading-snug">{q.question}</p>
      <div className="space-y-2">
        {q.options.map((opt, i) => {
          const isSelected = selected === i;
          const isCorrect = i === q.correctIndex;
          const showResult = selected !== null;
          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={selected !== null}
              className={`w-full rounded-xl border px-3 py-2.5 text-start text-sm font-medium transition-colors
                ${!showResult ? "border-orange-200 bg-card/70 hover:border-orange-400 dark:border-orange-800/70" : ""}
                ${showResult && isCorrect ? "border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : ""}
                ${showResult && isSelected && !isCorrect ? "border-red-400 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300" : ""}
                ${showResult && !isSelected && !isCorrect ? "border-orange-200 opacity-60 dark:border-orange-800/70" : ""}
              `}
            >
              <span className="flex items-center gap-2">
                {showResult && isCorrect && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />}
                {showResult && isSelected && !isCorrect && <XCircle className="h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-400" aria-hidden />}
                {opt}
              </span>
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <p className="rounded-xl bg-background/50 px-3 py-2 text-xs italic opacity-80">{q.explanation}</p>
      )}
      {selected !== null && (
        <button
          onClick={handleNext}
          className="w-full rounded-full bg-orange-500 py-2 text-sm font-extrabold text-[#111613] transition-colors hover:bg-orange-400"
        >
          {current + 1 < total ? t("ai.quiz.next") : t("ai.quiz.result")}
        </button>
      )}
    </div>
  );
}

const DIFFICULTY_STYLES: Record<ChallengeData["difficulty"], string> = {
  difficile: "text-red-800 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-950/40 dark:border-red-800",
  moyen: "text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-800",
  facile: "text-emerald-800 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-800",
};

function ChallengeCard({ data }: { data: ChallengeData }) {
  const { t } = useI18n();
  const [checked, setChecked] = useState<boolean[]>(data.tasks.map(() => false));
  const done = checked.filter(Boolean).length;
  const pct = Math.round((done / data.tasks.length) * 100);

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">{data.title}</p>
          <p className="mt-0.5 text-xs opacity-70">{data.description}</p>
        </div>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${DIFFICULTY_STYLES[data.difficulty]}`}>
          {t(`cnt.agent.difficulty.${data.difficulty}`)}
        </span>
      </div>

      <div className="flex items-center gap-3 text-xs opacity-80">
        <span title={t("cnt.agent.timeframe", { timeframe: data.timeframe })}>{data.timeframe}</span>
        <span className="font-bold text-orange-700 dark:text-orange-400">+{data.xp} XP</span>
        <span className="ms-auto">{done}/{data.tasks.length} {t("ai.tasks")}</span>
      </div>

      <div className="h-1.5 rounded-full bg-foreground/10">
        <div className="h-full rounded-full bg-orange-500 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>

      <div className="space-y-2">
        {data.tasks.map((task, i) => (
          <label key={i} className="group flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={checked[i]}
              onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))}
              className="mt-0.5 h-4 w-4 rounded accent-orange-500"
            />
            <span className={`text-sm transition-opacity ${checked[i] ? "line-through opacity-60" : ""}`}>
              {task}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

function AnalysisCard({ data }: { data: AnalysisData }) {
  const { t } = useI18n();
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Brain className="h-5 w-5 shrink-0 text-orange-500" aria-hidden />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider opacity-70">{t("ai.personality")}</p>
          <p className="font-bold">{data.personalityType}</p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider opacity-70">{t("ai.strengths")}</p>
        {data.strengths.map((s) => (
          <div key={s.label} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium">{s.label}</span>
              <span className="font-bold">{s.score}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-foreground/10">
              <div className="h-full rounded-full bg-orange-500 transition-all duration-700" style={{ width: `${s.score}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider opacity-70">{t("ai.fields")}</p>
        {data.recommendedFields.map((f) => (
          <div key={f.name} className="flex items-center gap-2 rounded-xl border border-orange-200 bg-background/40 px-3 py-2 dark:border-orange-800/70">
            <span className="flex-1 text-sm font-medium">{f.name}</span>
            <span className="text-sm font-bold">{f.match}%</span>
          </div>
        ))}
      </div>

      <p className="rounded-xl bg-background/50 p-3 text-xs italic leading-relaxed opacity-90">{data.tip}</p>
    </div>
  );
}

function FieldListCard({ data }: { data: FieldData }) {
  const { t } = useI18n();
  return (
    <div className="space-y-3">
      {data.fields.map((field) => (
        <div key={field.name} className="rounded-xl border border-orange-200 bg-background/40 p-3 dark:border-orange-800/70">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">{field.name}</p>
            <span className="text-xs font-bold text-orange-700 dark:text-orange-400">{field.match}% {t("ai.match")}</span>
          </div>
          <p className="mt-1 text-xs opacity-70">{field.description}</p>
          {field.schools.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {field.schools.map((school) => (
                <span key={school} className="rounded-lg border border-orange-200 bg-background/60 px-2 py-0.5 text-[11px] font-medium dark:border-orange-800/70" dir="auto">
                  {school}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function AskCard({ data, onPick }: { data: AskData; onPick: (id: string, label: string) => void }) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold">{data.question}</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {data.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onPick(opt.id, opt.label)}
            className="rounded-xl border border-orange-200 bg-card/70 px-3 py-2 text-start text-sm font-medium transition-colors hover:border-orange-400 hover:text-orange-700 dark:border-orange-800/70 dark:hover:text-orange-300"
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Message bubble — space rf-body bubble, mark avatar for Rafi only
// ─────────────────────────────────────────────────────────────────────────────

function MessageBubble({ msg, onAskPick }: { msg: ChatMessage; onAskPick: (id: string, label: string) => void }) {
  const { t } = useI18n();
  const isRafi = msg.role === "rafi";
  const hasRich = Boolean(msg.data) || msg.type === "locked";

  return (
    <div className={`qe-msg flex items-start gap-3 ${isRafi ? "" : "flex-row-reverse"}`}>
      {isRafi && <RafiLogo iconOnly size={36} className="mt-1 shrink-0" />}
      <div
        className={`${RF.body} max-w-[85%] rounded-[1.25rem] px-5 py-4 sm:max-w-[75%] ${
          isRafi
            ? "rounded-ss-md border border-orange-200 bg-orange-100 text-[#111613] dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-50"
            : "rounded-ee-md bg-[#111613] text-[#f5f6f3] dark:bg-orange-500 dark:text-[#111613]"
        }`}
      >
        <p className="whitespace-pre-wrap">{msg.content.replace(/\*\*/g, "")}</p>
        {hasRich && (
          <div className="mt-4">
            {msg.type === "quiz" && msg.data && <QuizCard data={msg.data as QuizData} />}
            {msg.type === "challenge" && msg.data && <ChallengeCard data={msg.data as ChallengeData} />}
            {msg.type === "analysis" && msg.data && <AnalysisCard data={msg.data as AnalysisData} />}
            {msg.type === "field-list" && msg.data && <FieldListCard data={msg.data as FieldData} />}
            {msg.type === "ask" && msg.data && <AskCard data={msg.data as AskData} onPick={onAskPick} />}
            {msg.type === "locked" && (
              <Link
                href="/trial"
                className="qe-press inline-flex min-h-11 items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-extrabold text-[#111613] transition-colors hover:bg-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
              >
                <Crown className="h-4 w-4" aria-hidden />
                {t("ai.locked.cta")}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage — header, chat, composer (space AgentPage)
// ─────────────────────────────────────────────────────────────────────────────

/** Space quick chips, in space order. */
const QUICK_ACTIONS = [
  "ai.quick.analyze",
  "ai.quick.fields",
  "ai.quick.challenge",
  "ai.quick.quiz",
] as const;

interface RafiAgentChatProps {
  profile?: StudentProfile;
  className?: string;
  onProfileChange?: (profile: StudentProfile) => void;
  /** Premium notice rendered under the header (real-plan state, no space equivalent). */
  banner?: ReactNode;
}

export default function RafiAgentChat({ profile = {}, className = "", onProfileChange, banner }: RafiAgentChatProps) {
  const { t, locale, dir } = useI18n();
  const { isPremium, loading: premiumLoading } = usePremium();
  // Until the plan is known, treat the user as free: the API enforces it anyway.
  const aiLocked = premiumLoading || !isPremium;
  const greeting = (): ChatMessage => ({
    id: "rafi-greeting",
    role: "rafi",
    type: "text",
    content: t("ai.greeting"),
    timestamp: new Date(),
  });
  const [messages, setMessages] = useState<ChatMessage[]>([greeting()]);
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const staged = focused || input.length > 0 || isTyping;
  const chromeDim = `transition-[opacity,filter] duration-350 ease-out motion-reduce:transition-none ${
    staged ? "opacity-[.62] blur-[1.5px] saturate-[.75] motion-reduce:opacity-100 motion-reduce:blur-none motion-reduce:saturate-100" : ""
  }`;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping]);

  useEffect(() => {
    setMessages((current) =>
      current.map((m) => (m.id === "rafi-greeting" ? { ...m, content: t("ai.greeting") } : m))
    );
  }, [locale, t]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      type: "text",
      content: text.trim(),
      timestamp: new Date(),
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setError("");
    setIsTyping(true);

    try {
      const { message, profile: next } = await generateAgentResponse(text, profile, locale, messages, {
        lockedMessage: aiLocked ? t("ai.locked.message") : undefined,
      });
      onProfileChange?.(next);
      setMessages((m) => [...m, message]);
    } catch {
      setInput(text);
      setError(
        pick(
          locale,
          "Rafi n'a pas pu répondre. Réessaie dans un instant.",
          "Rafi couldn't reply. Try again in a moment.",
          "لم يتمكن رافي من الرد. حاول مرة أخرى بعد لحظة."
        )
      );
    } finally {
      setIsTyping(false);
    }
  };

  const newConversation = () => {
    setMessages([greeting()]);
    setInput("");
    setError("");
  };

  return (
    <div className={`relative mx-auto flex w-full max-w-[48rem] flex-col px-4 pb-16 pt-10 sm:px-6 ${className}`} dir={dir}>
      {/* Stage glow while composing / answering */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_42%,rgb(232_90_23/0.10),transparent_70%)] transition-opacity duration-500 motion-reduce:transition-none ${staged ? "opacity-100" : "opacity-0"}`}
      />

      <header className={`relative flex items-center gap-5 border-b border-[var(--qe-hairline)] pb-7 ${chromeDim}`}>
        <span className="relative shrink-0">
          <RafiFox size={64} mood={isTyping ? "thinking" : staged ? "encouraging" : "neutral"} decorative />
          <span className="absolute bottom-1 end-0 h-3 w-3 rounded-full border-2 border-background bg-emerald-500" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-extrabold tabular-nums text-orange-600 dark:text-orange-400" aria-hidden>06</p>
          <h1 className={`${RF.h2} mt-1 text-foreground`}>{t("ai.title")}</h1>
          <p className="mt-1.5 text-sm font-semibold text-muted-foreground">{t("ai.online")}</p>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={newConversation}
            className="shrink-0 cursor-pointer py-2 text-sm font-extrabold text-muted-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300"
          >
            {pick(locale, "Nouvelle conversation", "New conversation", "محادثة جديدة")}
          </button>
        )}
      </header>

      {banner}

      <section className="relative flex min-h-[52vh] flex-col" aria-label={t("ai.title")}>
        <div className="flex-1 space-y-6 py-10">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} onAskPick={(id) => void sendMessage(id)} />
          ))}

          {isTyping && (
            <div className="flex items-start gap-3" role="status">
              <span className="mt-1 shrink-0">
                <RafiFox size={36} mood="thinking" decorative />
              </span>
              <div
                className="w-72 max-w-[85%] rounded-[1.25rem] rounded-ss-md border border-orange-200 bg-orange-50 px-5 py-4 dark:border-orange-800/70 dark:bg-orange-950/60 sm:max-w-[75%]"
                aria-label={t("ai.typing")}
              >
                <span className="sr-only">{t("ai.typing")}</span>
                <div className="qe-skeleton h-3.5 w-full" />
                <div className="qe-skeleton mt-2.5 h-3.5 w-4/5" />
                <div className="qe-skeleton mt-2.5 h-3.5 w-2/5" />
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-[1.25rem] border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
              {error}
            </p>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-[var(--qe-hairline)] pt-5 pb-[env(safe-area-inset-bottom)]">
          <div className={`mb-4 flex flex-wrap gap-2 ${chromeDim}`}>
            {QUICK_ACTIONS.map((key, i) => {
              const label = t(key);
              const locked = aiLocked && !isFreeAgentRequest(label);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => void sendMessage(label)}
                  disabled={isTyping}
                  aria-label={locked ? `${label} (${t("premium.badge")})` : undefined}
                  className="qe-press qe-rise cursor-pointer rounded-full border border-[var(--qe-hairline)] px-4 py-2 text-xs font-extrabold text-foreground/80 transition-colors hover:border-orange-400 hover:text-orange-700 disabled:opacity-60 dark:hover:border-orange-500 dark:hover:text-orange-300"
                  style={{ "--d": `${i * 0.05}s` } as CSSProperties}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-3"
          >
            <label htmlFor="rafi-input" className="sr-only">{t("ai.placeholder")}</label>
            <input
              id="rafi-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={t("ai.placeholder")}
              disabled={isTyping}
              dir={dir}
              className="min-w-0 flex-1 rounded-full border-2 border-[var(--qe-hairline)] bg-card px-5 py-3.5 text-base font-medium text-foreground outline-none transition-[border-color] duration-200 placeholder:text-muted-foreground/70 focus:border-orange-500 disabled:opacity-60"
            />
            <button
              type="submit"
              id="rafi-chat-send-btn"
              aria-label={t("ai.send")}
              disabled={!input.trim() || isTyping}
              className="qe-press flex h-13 w-13 shrink-0 cursor-pointer items-center justify-center rounded-full bg-orange-500 p-3.5 text-[#111613] enabled:hover:bg-orange-400 disabled:opacity-60"
            >
              {isTyping ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
              ) : (
                <Send className="h-5 w-5 rtl:-scale-x-100" aria-hidden />
              )}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
