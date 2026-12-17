"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark } from "lucide-react";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageContainer from "@/components/shared/PageContainer";
import SectionTitle from "@/components/design/SectionTitle";
import { RF } from "@/components/design/space";
import PageHeader from "@/components/design/PageHeader";
import Peel, { type PeelSheet } from "@/components/design/Peel";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";
import { getFieldsCatalog } from "@/lib/mocks";
import { useAssessmentStore } from "@/lib/assessment-store";
import { useSession } from "@/lib/auth-client";
import { SpaceMotionStyles } from "@/components/marketing/space-motion";

const HAIRLINE = "border-[#bcc7ae] dark:border-[#4f6049]";
const SLATE600 = "text-[#414c3d] dark:text-[#c9d2c0]";
const SLATE500 = "text-[#5b6654] dark:text-[#a9b59e]";

const LOCAL_CSS = `
.pub-reveal{opacity:0;transform:translateY(16px);transition:opacity .5s cubic-bezier(.23,1,.32,1),transform .5s cubic-bezier(.23,1,.32,1);transition-delay:var(--d,0s)}
.pub-reveal.pub-in{opacity:1;transform:translateY(0)}
.pub-reveal-sweep{opacity:0;transform:translateY(10px);transition:opacity .55s ease,transform .65s cubic-bezier(.23,1,.32,1),clip-path .72s cubic-bezier(.23,1,.32,1);transition-delay:var(--d,0s);clip-path:inset(-2% 102% -2% -2%)}
[dir="rtl"] .pub-reveal-sweep{clip-path:inset(-2% -2% -2% 102%)}
.pub-reveal-sweep.pub-in{opacity:1;transform:translateY(0);clip-path:inset(-2% -2% -2% -2%)}
.pub-press{transition:transform .14s cubic-bezier(.23,1,.32,1),border-color .18s ease,background-color .18s ease,color .18s ease}
.pub-press:active{transform:scale(.985)}
@media(prefers-reduced-motion:reduce){.pub-reveal,.pub-reveal-sweep{opacity:1;transform:none;clip-path:none;transition:opacity .18s ease}.pub-press:active{transform:none}}
`;

/** Space Reveal (rise / sweep), observed wrapper stays unclipped. */
function Reveal({ children, delay = 0, variant = "rise" }: { children: ReactNode; delay?: number; variant?: "rise" | "sweep" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    const io = new IntersectionObserver((entries) => { if (entries[0]?.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref}>
      <div className={`${variant === "rise" ? "pub-reveal" : "pub-reveal-sweep"} ${shown ? "pub-in" : ""} h-full`} style={{ "--d": `${delay}s` } as CSSProperties}>{children}</div>
    </div>
  );
}

/** Space RateBar: fill grows from 0 on mount. */
function RateBar({ value }: { value: number }) {
  const [width, setWidth] = useState(() => (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? value : 0));
  useEffect(() => { const raf = requestAnimationFrame(() => setWidth(value)); return () => cancelAnimationFrame(raf); }, [value]);
  return (
    <div className="qe-progress mt-2.5 h-1.5 rounded-full bg-[#d8ded0] dark:bg-[#4f6049]" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className="qe-progress-fill" style={{ width: `${Math.min(100, Math.max(0, width))}%` }} />
    </div>
  );
}

/** Animated counter, space AnimatedNumber (650ms ease-out-expo). */
function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(() => (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? value : 0));
  const fromRef = useRef(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      fromRef.current = value;
      return;
    }
    const from = fromRef.current;
    if (from === value) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    let start = 0;
    const dur = 650;
    const settle = window.setTimeout(() => {
      setDisplay(value);
      fromRef.current = value;
    }, dur + 150);
    const tick = (now: number) => {
      if (!start) start = now;
      const k = Math.max(0, Math.min(1, (now - start) / dur));
      const eased = 1 - Math.pow(2, -10 * k);
      const current = from + (value - from) * (k === 1 ? 1 : eased);
      setDisplay(Math.round(current));
      fromRef.current = current;
      if (k < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
    };
  }, [value]);
  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

/**
 * Orientation page — 1:1 with space OrientationPage: PageShell hero,
 * 4 short ruled items, spotlight fields list (expandable, bookmarkable),
 * Behind-the-score peel, free/premium table, disclaimer, CTA.
 */
export default function OrientationPageContent() {
  const { t, locale, dir } = useI18n();
  const { session } = useSession();
  const savedFields = useAssessmentStore((s) => s.savedFields);
  const toggleSavedField = useAssessmentStore((s) => s.toggleSavedField);
  const [litField, setLitField] = useState<string | null>(null);

  const isAr = locale === "ar";
  const isEn = locale === "en";
  const pick = (fr: string, en: string, ar: string) => (isAr ? ar : isEn ? en : fr);

  const items = [
    {
      title: pick("Tes forces", "Your strengths", "نقاط قوتك"),
      text: pick(
        "Les matières où tu es à l'aise, et ta façon d'apprendre.",
        "The subjects you excel at, and how you learn.",
        "المواد التي تبرع فيها، وطريقتك في التعلم.",
      ),
    },
    {
      title: pick("Tes intérêts", "Your interests", "اهتماماتك"),
      text: pick(
        "Sciences, commerce, création, aide aux autres, tech…",
        "Science, business, creative fields, helping others, tech…",
        "العلوم، التجارة، الابتكار، مساعدة الآخرين، التكنولوجيا…",
      ),
    },
    {
      title: pick("Tes préférences", "Your preferences", "تفضيلاتك"),
      text: pick(
        "Seul ou en équipe, théorie ou pratique, cadre ou autonomie.",
        "Solo or team, theory or practice, structure or autonomy.",
        "فردي أو جماعي، نظري أو تطبيقي، إطار أو استقلالية.",
      ),
    },
    {
      title: pick("Ta projection", "Your projection", "رؤيتك"),
      text: pick(
        "Les métiers et environnements qui te motivent vraiment.",
        "The careers and environments that truly motivate you.",
        "المهن والبيئات التي تحفزك حقاً.",
      ),
    },
  ];

  const fields = [...getFieldsCatalog(locale)].sort((a, b) => b.score - a.score);

  const sheets: [PeelSheet, PeelSheet, PeelSheet] = [
    {
      title: pick("1 · Tes réponses", "1 · Your answers", "1 · إجاباتك"),
      body: pick(
        "12 questions courtes : filière, matières fortes, intérêts, façon de travailler, ville, budget. Rien de mystérieux, rien de psychologique.",
        "12 short questions: stream, strong subjects, interests, work style, city, budget. Nothing mysterious, nothing psychological.",
        "12 سؤالاً قصيراً: الشعبة، المواد القوية، الاهتمامات، طريقة العمل، المدينة، الميزانية. لا غموض ولا تحليل نفسي.",
      ),
      chips: [
        pick("Filière", "Stream", "الشعبة"),
        pick("Matières", "Subjects", "المواد"),
        pick("Intérêts", "Interests", "الاهتمامات"),
        pick("Budget", "Budget", "الميزانية"),
      ],
    },
    {
      title: pick("2 · Les règles", "2 · The rules", "2 · القواعد"),
      body: pick(
        "Des règles claires et déterministes comparent ton profil aux exigences réelles de chaque domaine : seuils, matières clés, concours. Même profil, même résultat — toujours.",
        "Clear, deterministic rules compare your profile to each field's real requirements: cutoffs, key subjects, entrance exams. Same profile, same result — always.",
        "قواعد واضحة وحتمية تقارن ملفك بمتطلبات كل مجال الحقيقية: العتبات، المواد الأساسية، المباريات. نفس الملف، نفس النتيجة — دائماً.",
      ),
      chips: [
        pick("Seuils", "Cutoffs", "العتبات"),
        pick("Concours", "Exams", "المباريات"),
        pick("Exigences", "Requirements", "المتطلبات"),
      ],
    },
    {
      title: pick("3 · Ton score, expliqué", "3 · Your score, explained", "3 · نتيجتك، مشروحة"),
      body: pick(
        "Chaque domaine reçoit un score d'affinité, avec tes atouts, les points à préparer et une prochaine action concrète. Des pistes à explorer — jamais une promesse d'admission.",
        "Each field gets an affinity score, with your strengths, what to prepare and one concrete next action. Paths to explore — never a promise of admission.",
        "كل مجال يحصل على درجة توافق، مع نقاط قوتك وما يجب تحضيره وخطوة تالية ملموسة. مسارات للاستكشاف — لا وعد بالقبول أبداً.",
      ),
      chips: [
        pick("Atouts", "Strengths", "نقاط القوة"),
        pick("À préparer", "To prepare", "للتحضير"),
        pick("Prochaine action", "Next action", "الخطوة التالية"),
      ],
    },
  ];

  const rows: string[][] = isAr
    ? [
        ["استبيان التقييم", "12 سؤالاً قصيراً", "10 أسئلة معمقة إضافية"],
        ["الملف الشخصي", "ملخص أولي", "تحليل دقيق ومفصل"],
        ["الشعب والمدارس المقترحة", "ثلاثة مجالات ممكنة", "شروحات مفصلة لكل شعبة ومؤسسة"],
        ["المهارات الشخصية (Soft Skills)", "أولوية أولى للتدريب", "خطة تدريب وتطوير مخصصة"],
        ["خريطة الطريق (Roadmap)", "—", "خطة عمل كاملة على 4 مراحل للمباريات"],
        ["طريقة الدفع", "مجاني", "19 درهم بتحويل عبر واتساب، التفعيل بعد التحقق"],
      ]
    : isEn
      ? [
          ["Assessment", "12 short questions", "10 additional in-depth questions"],
          ["Profile", "Initial summary", "Detailed, comprehensive analysis"],
          ["Suggested fields", "Three top domains", "In-depth insights per field & school"],
          ["Soft skills", "First priority skill", "Personalized improvement plan"],
          ["Roadmap", "—", "Full 4-step Moroccan exam roadmap"],
          ["Payment", "Free", "19 DH by transfer via WhatsApp, activated after verification"],
        ]
      : [
          ["Questionnaire", "12 questions courtes", "10 questions approfondies supplémentaires"],
          ["Profil", "Résumé initial", "Analyse détaillée"],
          ["Domaines suggérés", "Trois domaines possibles", "Explications approfondies par domaine"],
          ["Soft skills", "Première piste", "Plan personnalisé d'amélioration"],
          ["Roadmap", "—", "Feuille de route complète en 4 étapes"],
          ["Paiement", "Gratuit", "19 DH par virement via WhatsApp, activé après vérification"],
        ];

  return (
    <PageContainer className={RF.pagepad} dir={dir}>
      <SpaceMotionStyles />
      <style>{LOCAL_CSS}</style>
      <Breadcrumbs
        items={[
          { name: pick("Accueil", "Home", "الرئيسية"), path: "/" },
          { name: pick("Orientation", "Orientation", "التوجيه"), path: "/orientation" },
        ]}
      />

      <PageHeader
        index="01"
        title={pick(
          "L'orientation, c'est d'abord se connaître.",
          "Orientation starts with knowing yourself.",
          "التوجيه يبدأ أولاً بمعرفة الذات.",
        )}
        description={pick(
          "Qui tu es, ce qui t'intéresse, ce que les études peuvent t'offrir. Rafi croise les trois, étape par étape.",
          "Who you are, what interests you, what higher education offers. Rafi crosses the three, step by step.",
          "من أنت، ما يثير اهتمامك، وما تقدمه الدراسات. رافي يوفق بينها خطوة بخطوة.",
        )}
      />

      <div className="mt-14 grid gap-x-12 sm:grid-cols-2">
        {items.map((it, i) => (
          <Reveal key={it.title} variant="sweep" delay={i * 0.07}>
            <article className={`${RF.row} h-full border-t ${HAIRLINE}`}>
              <h3 className={`${RF.h3} text-foreground`}>{it.title}</h3>
              <p className={`${RF.body} mt-2 max-w-sm ${SLATE600}`}>{it.text}</p>
            </article>
          </Reveal>
        ))}
      </div>

      <section className="mt-16">
        <Reveal>
        <SectionTitle
          title={pick(
            "Les domaines que Rafi explore avec toi",
            "The fields Rafi explores with you",
            "المجالات التي يستكشفها رافي معك",
          )}
        />
        </Reveal>
        <p className={`mt-4 text-sm font-semibold ${SLATE500}`}>
          {pick(
            "Survole ou touche un domaine : il s'éclaire, les autres s'effacent.",
            "Hover or tap a field: it lights up, the rest recede.",
            "مرّر أو المس مجالاً: يضيء هو وتتراجع البقية.",
          )}
        </p>
        <div
          className={`qe-spot mt-8 border-t ${HAIRLINE}`}
          data-focus={litField ?? undefined}
        >
          {fields.map((f, i) => {
            const lit = (litField ?? fields[0]?.id) === f.id;
            const saved = savedFields.includes(f.id);
            return (
              <article
                key={f.id}
                data-lit={lit}
                onMouseEnter={() => setLitField(f.id)}
                className={`border-b ${HAIRLINE}`}
              >
                <div className="flex items-center gap-4 py-5 sm:gap-6">
                  <button
                    type="button"
                    aria-expanded={lit}
                    onClick={() => setLitField(f.id)}
                    onFocus={() => setLitField(f.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-baseline gap-4 text-start sm:gap-6"
                  >
                    <span
                      className="font-display w-8 shrink-0 text-sm font-extrabold tabular-nums text-orange-600 dark:text-orange-400"
                      aria-hidden
                    >
                      0{i + 1}
                    </span>
                    <span
                      className={`min-w-0 flex-1 font-extrabold leading-tight text-foreground transition-[font-size] duration-300 ${
                        lit ? `${RF.h2} ![font-family:inherit] ![font-stretch:normal]` : "text-xl sm:text-2xl"
                      }`}
                    >
                      {f.name}
                    </span>
                    <span
                      className={`font-display shrink-0 font-extrabold text-orange-600 transition-[font-size] duration-300 dark:text-orange-400 ${
                        lit ? RF.numXl : RF.numMd
                      }`}
                    >
                      <AnimatedNumber value={f.score} suffix="%" />
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={saved}
                    aria-label={`${pick("Enregistrer", "Save", "حفظ")} ${f.name}`}
                    onClick={() => toggleSavedField(f.id)}
                    className={`pub-press flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border ${
                      saved
                        ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300"
                        : `border-[#7d8a72] ${SLATE500} hover:border-orange-400 hover:text-orange-600 dark:border-[#4f6049] dark:hover:text-orange-300`
                    }`}
                  >
                    <span key={String(saved)} className={saved ? "hrp-saved-pulse flex rounded-full" : "flex"}>
                      <Bookmark className="h-5 w-5" fill={saved ? "currentColor" : "none"} aria-hidden />
                    </span>
                  </button>
                </div>
                <div className="hrp-expand" data-open={lit}>
                  <div>
                    <div className="hrp-expand-inner pb-7 ps-12 pe-2 sm:ps-14">
                      <div className="max-w-2xl"><RateBar value={f.score} /></div>
                      <p className={`${RF.small} mt-4 max-w-2xl ${SLATE600}`}>
                        {f.explanation}
                      </p>
                      <p className={`${RF.small} mt-3 max-w-2xl font-medium text-foreground`}>
                        <strong className="text-orange-600 dark:text-orange-400">
                          {pick("Prochaine action — ", "Next action — ", "الخطوة التالية — ")}
                        </strong>
                        {f.nextAction}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-16">
        <Reveal>
        <SectionTitle
          title={pick("Derrière le score", "Behind the score", "خلف النتيجة")}
          description={pick(
            "Pas de boîte noire : soulève les couches et regarde comment Rafi calcule ton affinité.",
            "No black box: lift the layers and see how Rafi computes your affinity.",
            "لا صندوق أسود: ارفع الطبقات وانظر كيف يحسب رافي توافقك.",
          )}
        />
        </Reveal>
        <div className="mt-12">
          <Peel
            sheets={sheets}
            rtl={isAr}
            ariaLabel={pick(
              "Découvrir comment le score est calculé",
              "Reveal how the score is calculated",
              "اكتشف كيف تُحسب النتيجة",
            )}
            hint={pick(
              "Fais glisser pour soulever les couches.",
              "Drag to lift the layers.",
              "اسحب لرفع الطبقات.",
            )}
          />
        </div>
      </section>

      <section className="mt-16">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] table-fixed text-start text-sm">
            <caption className="sr-only">{t("pub.orientation.tableCaption")}</caption>
            <thead>
              <tr className="border-b-2 border-foreground">
                <th scope="col" className="w-[26%] py-5 pe-6" />
                <th
                  scope="col"
                  className="w-[32%] py-5 pe-6 text-start font-extrabold text-foreground"
                >
                  {t("pricing.free.name")}
                </th>
                <th
                  scope="col"
                  className="py-5 text-start font-extrabold text-orange-700 dark:text-orange-300"
                >
                  Premium · {t("premium.price")}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className={`border-b ${HAIRLINE}`}>
                  <th
                    scope="row"
                    className="py-5 pe-6 align-top text-start font-bold text-foreground"
                  >
                    {r[0]}
                  </th>
                  <td className={`py-5 pe-6 align-top leading-relaxed ${SLATE600}`}>
                    {r[1]}
                  </td>
                  <td className={`py-5 align-top leading-relaxed ${SLATE600}`}>{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mt-6 max-w-2xl text-xs leading-relaxed ${SLATE500}`}>
          {t("footer.disclaimer")}
        </p>
        <Link
          href={session ? "/assessment/basic" : PRODUCT_ROUTES.register}
          className={`${RF.btnStd} ${RF.btnInk} hrp-btn group mt-10`}
        >
          {t("hero.cta.free")}
          <ArrowRight className="h-5 w-5 transition-transform duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px] motion-reduce:transition-none" aria-hidden />
        </Link>
      </section>
    </PageContainer>
  );
}
