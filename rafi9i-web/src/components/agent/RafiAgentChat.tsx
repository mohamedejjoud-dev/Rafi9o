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
import Image from "next/image";
import { useI18n } from "@/lib/i18n";
import { usePremium } from "@/lib/premium";
import { RF } from "@/components/design/space";
import { focusCls, shineCls } from "@/components/auth/auth-ui";
import RafiFox from "@/components/mascot/RafiFox";

/** Space hairline: slate-200 / pine-700 (dark remap #4f6049 — the
 *  web --qe-hairline dark value #45543f is a step darker). */
const hairlineCls = "border-[#bcc7ae] dark:border-[#4f6049]";
/** Space rf-press: scale .985, not the rf-btn .97 of qe-press. */
const pressCls =
  "transition-[transform,border-color,background-color,color] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] motion-reduce:transition-none motion-reduce:active:scale-100";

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
          <div className="ms-auto font-display text-3xl font-extrabold tabular-nums text-orange-700 dark:text-orange-400">{pct}%</div>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#111613]/10 dark:bg-[#eef1ea]/10">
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
      <div className="h-1.5 rounded-full bg-[#111613]/10 dark:bg-[#eef1ea]/10">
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
                ${!showResult ? "border-orange-200 bg-[#ffffff]/70 hover:border-orange-400 dark:border-orange-800/70 dark:bg-[#1d271e]/70" : ""}
                ${showResult && isCorrect ? "border-[#93b29b] bg-[#93b29b]/15 text-[#3e4a41] dark:border-[#93b29b]/60 dark:bg-[#93b29b]/10 dark:text-[#93b29b]" : ""}
                ${showResult && isSelected && !isCorrect ? "border-red-400 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300" : ""}
                ${showResult && !isSelected && !isCorrect ? "border-orange-200 opacity-60 dark:border-orange-800/70" : ""}
              `}
            >
              <span className="flex items-center gap-2">
                {showResult && isCorrect && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3e4a41] dark:text-[#93b29b]" aria-hidden />}
                {showResult && isSelected && !isCorrect && <XCircle className="h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-400" aria-hidden />}
                {opt}
              </span>
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <p className="rounded-xl bg-[#ffffff]/50 px-3 py-2 text-xs italic opacity-80 dark:bg-[#1d271e]/50">{q.explanation}</p>
      )}
      {selected !== null && (
        <button
          onClick={handleNext}
          className={`w-full rounded-full bg-orange-500 py-2 text-sm font-extrabold text-[#0b0f0d] hover:bg-orange-400 dark:text-[#0e130f] ${pressCls} ${focusCls}`}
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
  facile: "text-[#3e4a41] bg-[#93b29b]/15 border-[#93b29b]/60 dark:text-[#93b29b] dark:bg-[#93b29b]/10 dark:border-[#93b29b]/40",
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

      <div className="h-1.5 rounded-full bg-[#111613]/10 dark:bg-[#eef1ea]/10">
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
            <div className="h-1.5 rounded-full bg-[#111613]/10 dark:bg-[#eef1ea]/10">
              <div className="h-full rounded-full bg-orange-500 transition-all duration-700" style={{ width: `${s.score}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider opacity-70">{t("ai.fields")}</p>
        {data.recommendedFields.map((f) => (
          <div key={f.name} className="flex items-center gap-2 rounded-xl border border-orange-200 bg-[#ffffff]/50 dark:bg-[#1d271e]/50 px-3 py-2 dark:border-orange-800/70">
            <span className="flex-1 text-sm font-medium">{f.name}</span>
            <span className="text-sm font-bold">{f.match}%</span>
          </div>
        ))}
      </div>

      <p className="rounded-xl bg-[#ffffff]/50 p-3 text-xs italic leading-relaxed opacity-90 dark:bg-[#1d271e]/50">{data.tip}</p>
    </div>
  );
}

function FieldListCard({ data }: { data: FieldData }) {
  const { t } = useI18n();
  return (
    <div className="space-y-3">
      {data.fields.map((field) => (
        <div key={field.name} className="rounded-xl border border-orange-200 bg-[#ffffff]/50 dark:bg-[#1d271e]/50 p-3 dark:border-orange-800/70">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">{field.name}</p>
            <span className="text-xs font-bold text-orange-700 dark:text-orange-400">{field.match}% {t("ai.match")}</span>
          </div>
          <p className="mt-1 text-xs opacity-70">{field.description}</p>
          {field.schools.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {field.schools.map((school) => (
                <span key={school} className="rounded-lg border border-orange-200 bg-[#ffffff]/60 px-2 py-0.5 text-[11px] font-medium dark:border-orange-800/70 dark:bg-[#1d271e]/60" dir="auto">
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
            className={`rounded-xl border border-orange-200 bg-[#ffffff]/70 px-3 py-2 text-start text-sm font-medium hover:border-orange-400 hover:text-orange-700 dark:border-orange-800/70 dark:bg-[#1d271e]/70 dark:hover:text-orange-300 ${pressCls} ${focusCls}`}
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

function MessageBubble({ msg, pending = false, onAskPick }: { msg: ChatMessage; pending?: boolean; onAskPick: (id: string, label: string) => void }) {
  const { t } = useI18n();
  const isRafi = msg.role === "rafi";
  const hasRich = Boolean(msg.data) || msg.type === "locked";

  return (
    <div className={`qe-msg flex items-start gap-3 ${isRafi ? "" : "flex-row-reverse"}`}>
      {isRafi && (
        <Image src="/images/rafi9i-mark.png" alt="" width={36} height={36} className="mt-1 h-9 w-9 shrink-0 object-contain" aria-hidden />
      )}
      <div
        className={`${RF.body} max-w-[85%] rounded-[1.25rem] px-5 py-4 sm:max-w-[75%] ${
          isRafi
            ? "rounded-ss-md border border-orange-200 bg-orange-100 text-[#111613] dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-50"
            : "rounded-ee-md bg-[#111613] text-[#f5f6f3] dark:bg-orange-500 dark:text-[#0e130f]"
        } ${pending ? "opacity-80" : ""}`}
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
                className={`${RF.btnStd} ${shineCls} ${focusCls} bg-orange-500 text-[#0b0f0d] hover:bg-orange-400 dark:text-[#0e130f]`}
              >
                <span className="relative z-[2] inline-flex items-center justify-center gap-2">
                  <Crown className="h-4 w-4" aria-hidden />
                  {t("ai.locked.cta")}
                </span>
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
  const [pendingId, setPendingId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const conversationRef = useRef(0);

  const staged = focused || input.length > 0 || isTyping;
  const chromeDim = `transition-[opacity,filter,transform] duration-[350ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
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
      current.length === 1
        ? current.map((m) => (m.id === "rafi-greeting" ? { ...m, content: t("ai.greeting") } : m))
        : current
    );
  }, [locale, t]);

  const sendMessage = async (text: string, display?: string) => {
    if (!text.trim() || isTyping) return;
    const generation = conversationRef.current;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      type: "text",
      content: (display ?? text).trim(),
      timestamp: new Date(),
    };
    setMessages((m) => [...m, userMsg]);
    setPendingId(userMsg.id);
    setInput("");
    setError("");
    setIsTyping(true);

    try {
      const { message, profile: next } = await generateAgentResponse(text, profile, locale, messages, {
        lockedMessage: aiLocked ? t("ai.locked.message") : undefined,
      });
      if (generation !== conversationRef.current) return;
      onProfileChange?.(next);
      setMessages((m) => [...m, message]);
    } catch {
      if (generation !== conversationRef.current) return;
      setInput(display ?? text);
      setError(
        pick(
          locale,
          "Rafi n'a pas pu répondre. Réessaie dans un instant.",
          "Rafi couldn't reply. Try again in a moment.",
          "لم يتمكن رافي من الرد. حاول مرة أخرى بعد لحظة."
        )
      );
    } finally {
      if (generation === conversationRef.current) {
        setIsTyping(false);
        setPendingId(null);
      }
    }
  };

  const newConversation = () => {
    conversationRef.current += 1;
    setMessages([greeting()]);
    setInput("");
    setError("");
    setIsTyping(false);
    setPendingId(null);
  };

  return (
    <div className={`rf9-page relative mx-auto flex w-full max-w-[48rem] flex-col px-4 pb-16 pt-10 sm:px-6 ${className}`} dir={dir}>
      {/* Space rf-page route rise, scoped (globals.css has none) */}
      <style>{`@keyframes rf9-page-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}@keyframes rf9-fade{from{opacity:0}to{opacity:1}}.rf9-page{animation:rf9-page-in .26s cubic-bezier(0.23,1,0.32,1) both}@media(prefers-reduced-motion:reduce){.rf9-page{animation:rf9-fade .18s ease both!important}}`}</style>
      {/* Stage glow while composing / answering (Space rf-stage-glow:
          accent at 10% — orange-500 light, orange-400 dark) */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_42%,rgb(232_90_23/0.10),transparent_70%)] transition-opacity duration-500 motion-reduce:transition-none dark:bg-[radial-gradient(ellipse_70%_55%_at_50%_42%,rgb(242_118_46/0.10),transparent_70%)] ${staged ? "opacity-100" : "opacity-0"}`}
      />

      <header className={`relative flex items-center gap-5 border-b ${hairlineCls} pb-7 ${chromeDim}`}>
        <span className="relative shrink-0">
          <RafiFox size={64} mood={isTyping ? "thinking" : staged ? "encouraging" : "neutral"} decorative />
          <span className="absolute bottom-1 end-0 h-3 w-3 rounded-full border-2 border-[#f5f6f3] bg-[#93b29b] dark:border-[#0e130f]" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-extrabold tabular-nums text-orange-600 dark:text-orange-400" aria-hidden>06</p>
          <h1 className={`${RF.h2} mt-1 !text-[#111613] dark:!text-[#eef1ea]`}>{t("ai.title")}</h1>
          <p className="mt-1.5 text-sm font-semibold text-[#5b6654] dark:text-[#a9b59e]">{t("ai.online")}</p>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={newConversation}
            className={`shrink-0 cursor-pointer py-2 text-sm font-extrabold text-[#414c3d] transition-colors duration-200 hover:text-orange-700 dark:text-[#c9d2c0] dark:hover:text-orange-300 ${focusCls}`}
          >
            {pick(locale, "Nouvelle conversation", "New conversation", "محادثة جديدة")}
          </button>
        )}
      </header>

      {banner}

      <section className="relative flex min-h-[52vh] flex-col" aria-label={t("ai.title")}>
        <div className="flex-1 space-y-6 py-10">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} pending={msg.id === pendingId} onAskPick={(id, label) => void sendMessage(id, label)} />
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
                {/* Space rf-skeleton + rf-skel-line: .85rem pill,
                    #dde3d5 / dark #232e24, shine sweep (RTL mirrored) */}
                <div className="h-[0.85rem] w-full rounded-full bg-[linear-gradient(100deg,#dde3d5_30%,rgb(255_255_255/0.7)_50%,#dde3d5_70%)] bg-[length:200%_100%] [animation:qe-shimmer_1.5s_ease-in-out_infinite] rtl:[animation-direction:reverse] motion-reduce:animate-none dark:bg-[linear-gradient(100deg,#232e24_30%,rgb(238_241_234/0.09)_50%,#232e24_70%)]" />
                <div className="mt-2.5 h-[0.85rem] w-4/5 rounded-full bg-[linear-gradient(100deg,#dde3d5_30%,rgb(255_255_255/0.7)_50%,#dde3d5_70%)] bg-[length:200%_100%] [animation:qe-shimmer_1.5s_ease-in-out_infinite] rtl:[animation-direction:reverse] motion-reduce:animate-none dark:bg-[linear-gradient(100deg,#232e24_30%,rgb(238_241_234/0.09)_50%,#232e24_70%)]" />
                <div className="mt-2.5 h-[0.85rem] w-2/5 rounded-full bg-[linear-gradient(100deg,#dde3d5_30%,rgb(255_255_255/0.7)_50%,#dde3d5_70%)] bg-[length:200%_100%] [animation:qe-shimmer_1.5s_ease-in-out_infinite] rtl:[animation-direction:reverse] motion-reduce:animate-none dark:bg-[linear-gradient(100deg,#232e24_30%,rgb(238_241_234/0.09)_50%,#232e24_70%)]" />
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

        <div className={`border-t ${hairlineCls} pt-5 pb-[env(safe-area-inset-bottom)]`}>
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
                  className={`qe-rise cursor-pointer rounded-full border border-[#7d8a72] px-4 py-2 text-xs font-extrabold text-[#333b31] hover:border-orange-400 hover:text-orange-700 disabled:opacity-60 dark:border-[#4f6049] dark:text-[#dde1d8] dark:hover:border-orange-500 dark:hover:text-orange-300 ${pressCls} ${focusCls}`}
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
              className={`min-w-0 flex-1 rounded-full border-2 border-[#7d8a72] bg-[#ffffff] px-5 py-3.5 text-base font-medium text-[#111613] caret-[#b8430a] outline-none transition-[border-color] duration-200 placeholder:text-[#67735e] focus:border-orange-500 disabled:opacity-60 dark:border-[#64755a] dark:bg-[#1d271e] dark:text-[#eef1ea] dark:caret-[#f79a63] dark:placeholder:text-[#8b9780] ${focusCls}`}
            />
            <button
              type="submit"
              id="rafi-chat-send-btn"
              aria-label={t("ai.send")}
              disabled={!input.trim() || isTyping}
              className={`group flex h-13 w-13 shrink-0 cursor-pointer items-center justify-center rounded-full bg-orange-500 p-3.5 text-[#0b0f0d] enabled:hover:bg-orange-400 disabled:opacity-60 dark:text-[#0e130f] ${pressCls} ${focusCls}`}
            >
              {/* Space CrossfadeIcon: Send ↔ spinner through blur */}
              <span className="relative inline-flex h-5 w-5 flex-none rtl:-scale-x-100" aria-hidden>
                <Send className={`absolute inset-0 h-full w-full transition-[opacity,filter,transform] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:duration-[0.01ms] ${isTyping ? "scale-[0.72] -rotate-[14deg] opacity-0 blur-[4px]" : "scale-100 rotate-0 opacity-100 blur-0"}`} />
                <Loader2
                  className={`absolute inset-0 h-full w-full animate-spin transition-[opacity,filter,transform] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:duration-[0.01ms] ${isTyping ? "scale-100 rotate-0 opacity-100 blur-0" : "scale-[0.72] -rotate-[14deg] opacity-0 blur-[4px]"}`}
                  style={{ animationDuration: "0.65s" }}
                />
              </span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
