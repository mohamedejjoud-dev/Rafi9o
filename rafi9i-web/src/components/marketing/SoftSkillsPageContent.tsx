"use client";

import {
  Brain,
  Clock,
  Handshake,
  Lightbulb,
  MessagesSquare,
  Mic,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageContainer from "@/components/shared/PageContainer";
import SectionTitle from "@/components/design/SectionTitle";
import { RF } from "@/components/design/space";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";
import PageHeader from "@/components/design/PageHeader";

export default function SoftSkillsPageContent() {
  const { t, locale, dir } = useI18n();
  const [openSkill, setOpenSkill] = useState<string | null>(null);

  const isAr = locale === "ar";
  const isEn = locale === "en";

  const breadcrumbHome = isAr ? "الرئيسية" : isEn ? "Home" : "Accueil";
  const breadcrumbSoftSkills = isAr ? "المهارات الشخصية" : isEn ? "Soft Skills" : "Soft skills";

  const eyebrow = isAr ? "المهارات الشخصية والمنهجية" : isEn ? "Soft Skills" : "Soft skills";
  const title = isAr
    ? "المهارات التي تصنع الفارق الحقيقي، بدءاً من اليوم."
    : isEn
        ? "The skills that make all the difference, starting today."
        : "Les compétences qui font la différence, dès aujourd'hui.";

  const description = isAr
    ? "المهارات الشخصية (Soft Skills) هي الكفاءات الإنسانية والمنهجية: التواصل، التنظيم، العمل الجماعي، والمرونة. لها نفس وزن النقط الدراسية في المباريات والمسار المهني، والأجمل أنها قابلة للتدريب والتطوير."
    : isEn
        ? "Soft skills are human and methodical competencies: communicating, organizing, collaborating, and adapting. They matter as much as test scores in Moroccan grande école oral exams and future careers. And best of all: they can be developed."
        : "Les soft skills, ce sont les compétences humaines et méthodologiques : communiquer, s'organiser, coopérer, rebondir. Elles comptent autant que les notes — dans les études, les concours et la vie professionnelle. La bonne nouvelle ? Elles se travaillent.";

  const skills = [
    {
      icon: MessagesSquare,
      name: isAr ? "التواصل الفعال" : isEn ? "Communication" : "Communication",
      text: isAr
        ? "التعبير بوضوح كتابياً وشفوياً، والإنصات الحقيقي للآخر — أساس كل المهارات الأخرى."
        : isEn
            ? "Expressing ideas clearly in writing and speaking, and truly listening — the foundation of all skills."
            : "Exprimer une idée clairement, à l'écrit comme à l'oral, et écouter vraiment l'autre — la base de toutes les autres compétences.",
    },
    {
      icon: Users,
      name: isAr ? "العمل الجماعي" : isEn ? "Teamwork" : "Travail en équipe",
      text: isAr
        ? "التعاون، وتوزيع الأدوار، وتحقيق أهداف المجموعة حتى مع اختلاف وجهات النظر."
        : isEn
            ? "Cooperating, distributing roles, and driving a group forward, even when opinions differ."
            : "Coopérer, répartir les rôles et faire avancer un groupe, y compris quand les avis divergent.",
    },
    {
      icon: Clock,
      name: isAr ? "إدارة الوقت" : isEn ? "Time Management" : "Gestion du temps",
      text: isAr
        ? "تحديد الأولويات، والتخطيط الواقعي، والالتزام بالمواعيد دون إجهاد نفسي — المنقذ في سنوات الامتحانات."
        : isEn
            ? "Prioritizing, planning, and honoring commitments without burnout — the key to exam success."
            : "Prioriser, planifier et tenir ses engagements sans s'épuiser — la compétence qui sauve toutes les années d'examen.",
    },
    {
      icon: Mic,
      name: isAr ? "القيادة والمبادرة" : isEn ? "Leadership" : "Leadership",
      text: isAr
        ? "أخذ زمام المبادرة، وتحفيز الآخرين، وتحمل مسؤولية القرارات — على مقاسك بدءاً من القسم."
        : isEn
            ? "Taking initiatives, motivating others, and standing by decisions — starting right from the classroom."
            : "Prendre des initiatives, embarquer les autres dans un projet et assumer les décisions — à sa mesure, dès la classe.",
    },
    {
      icon: Lightbulb,
      name: isAr ? "حل المشكلات" : isEn ? "Problem Solving" : "Résolution de problèmes",
      text: isAr
        ? "تفكيك المسألة، وتجربة الفرضيات، وتعديل الحل — تماماً ما تتطلبه المباريات والامتحانات."
        : isEn
            ? "Breaking down complex issues, testing hypotheses, and iterating — exactly what exams demand."
            : "Découper un problème, tester des pistes et ajuster — exactement ce que demandent les études et les concours.",
    },
    {
      icon: Brain,
      name: isAr ? "التفكير النقدي" : isEn ? "Critical Thinking" : "Esprit critique",
      text: isAr
        ? "التمييز بين الحقيقة والرأي، والتحقق من المصادر، وبناء رأي مستقل أمام سيل المعلومات."
        : isEn
            ? "Distinguishing facts from opinions, verifying sources, and forming your own educated viewpoint."
            : "Distinguer un fait d'une opinion, vérifier une source et se forger sa propre avis face à la masse d'informations.",
    },
    {
      icon: Handshake,
      name: isAr ? "المرونة والتأقلم" : isEn ? "Adaptability" : "Adaptabilité",
      text: isAr
        ? "تقبل تغير البرامج أو الأهداف، والانطلاق مجدداً دون أن تفقد اتجاهك الأساسي."
        : isEn
            ? "Embracing changes in schedules, methods, or goals, and bouncing back without losing course."
            : "Accepter le changement de programme, de méthode ou d'objectif, et rebondir sans perdre son cap.",
    },
    {
      icon: ShieldCheck,
      name: isAr ? "الثقة بالنفس" : isEn ? "Self-Confidence" : "Confiance en soi",
      text: isAr
        ? "الجرأة على المشاركة، والتعلم من الأخطاء — حلقة إيجابية تُبنى بانتصارات يومية صغيرة."
        : isEn
            ? "Taking risks, speaking up, and learning from mistakes — a virtuous cycle built through small daily wins."
            : "Se lancer, oser participer et apprendre de ses erreurs — un cercle vertueux qui se construit par petites victoires.",
    },
  ];

  const steps = [
    {
      step: "1",
      title: isAr ? "حدد أولوياتك" : isEn ? "Identify your priorities" : "Identifie tes priorités",
      text: isAr
        ? "يكتشف التقييم المهارات التي يجب التركيز عليها أولاً وفقاً لملفك وطموحاتك."
        : isEn
            ? "The assessment spots the skills to work on first, matched to your profile and goals."
            : "L'évaluation repère les compétences à travailler en premier, selon ton profil et tes objectifs.",
    },
    {
      step: "2",
      title: isAr ? "انتقل للتطبيق" : isEn ? "Take concrete action" : "Passe à l'action",
      text: isAr
        ? "تتحول كل أولوية إلى تمارين وتحديات قصيرة قابلة للتطبيق خلال أسبوعك الدراسي."
        : isEn
            ? "Every priority translates into short, actionable micro-exercises during your school week."
            : "Chaque priorité se traduit en actions concrètes et courtes, réalisables pendant la semaine scolaire.",
    },
    {
      step: "3",
      title: isAr ? "استفد من الموارد" : isEn ? "Use curated resources" : "Appuie-toi sur des ressources",
      text: isAr
        ? "دروس، وبودكاست، وكتب إلكترونية موجهة لكل مهارة — بتركيز وبدون إغراق بالمعلومات."
        : isEn
            ? "Recommended courses, podcasts, and summaries for each skill — concise and curated."
            : "Cours, podcasts et e-books recommandés pour chaque compétence — sans noyer l'information.",
    },
    {
      step: "4",
      title: isAr ? "تابع تقدمك" : isEn ? "Track your growth" : "Suis ta progression",
      text: isAr
        ? "سجل إنجازاتك واطلع على سجلك الشخصي: ترى مجهودك يتطور يوماً بعد يوم."
        : isEn
            ? "Check off completed milestones and watch your progress become visible and motivating."
            : "Tu coches ce qui est fait, Rafi9i garde l'historique : les efforts deviennent visibles et motivants.",
    },
  ];

  return (
    <PageContainer className={RF.pagepad} dir={dir}>
      <Breadcrumbs
        items={[
          { name: breadcrumbHome, path: "/" },
          { name: breadcrumbSoftSkills, path: "/soft-skills" },
        ]}
      />

<PageHeader index="02" eyebrow={eyebrow} title={title} description={description} />

      {/* Skills grid */}
      <section aria-labelledby="competences-titre" className="mt-14">
        <SectionTitle
          title={
            isAr
              ? "المهارات الثماني التي يساعدك رافي على تطويرها"
              : isEn
                  ? "The eight skills Rafi helps you build"
                  : "Les huit compétences que Rafi9i t'aide à développer"
          }
        />
        <p className="mt-4 text-sm font-semibold text-muted-foreground">
          {isAr
            ? "سلّم مهاراتك، درجة بعد درجة. المس درجة لترى كيف تصعدها."
            : isEn
                ? "Your skills staircase, step by step. Tap a step to see how to climb it."
                : "L'escalier de tes compétences, marche après marche. Touche une marche pour voir comment la monter."}
        </p>
        <ol className="qe-spotlight-group mt-8">
          {skills.map((skill, i) => {
            const open = (openSkill ?? skills[0]?.name) === skill.name;
            return (
              <li
                key={skill.name}
                className="qe-spotlight-item"
                style={{ marginInlineStart: `min(${i * 4}%, ${i * 2}rem)` }}
              >
                <article
                  className={`border-t-2 py-5 pe-1 transition-colors duration-300 ${
                    open ? "border-orange-500" : `border-[var(--qe-hairline)]`
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenSkill(skill.name)}
                    onFocus={() => setOpenSkill(skill.name)}
                    className="flex w-full items-baseline gap-4 text-start"
                  >
                    <span
                      className={`qe-numeral flex h-10 w-10 shrink-0 translate-y-1 items-center justify-center self-center rounded-full text-sm transition-colors duration-300 ${
                        open
                          ? "bg-orange-500 text-[#111613]"
                          : "bg-[var(--qe-hairline)]/60 text-muted-foreground"
                      }`}
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    <span
                      className={`min-w-0 flex-1 font-extrabold leading-snug text-foreground transition-[font-size] duration-300 ${
                        open ? "text-2xl sm:text-3xl" : "text-[1.0625rem]"
                      }`}
                    >
                      {skill.name}
                    </span>
                    <skill.icon
                      className={`h-6 w-6 shrink-0 self-center transition-colors duration-300 ${
                        open ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground"
                      }`}
                      aria-hidden
                    />
                  </button>
                  <div
                    className="grid transition-[grid-template-rows] duration-[340ms]"
                    style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className={`${RF.small} ms-14 max-w-2xl pb-2 pt-4 text-muted-foreground`}>
                        {skill.text}
                      </p>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </section>

      {/* How Rafi helps */}
      <section aria-labelledby="methode-titre" className="mt-16">
        <SectionTitle
          title={isAr ? "كيف يساعدك رافي على التطور" : isEn ? "How Rafi guides your growth" : "Comment Rafi t'aide à progresser"}
          description={
            isAr
              ? "بروتوكول تدريب محدد يركز على متطلبات المباريات والمقابلات الشفوية للمدارس العليا."
              : isEn
                  ? "A targeted training framework calibrated for Moroccan grande école entrance oral exams."
                  : "Un protocole d'entraînement ciblé pour les concours et entretiens de sélection."
          }
        />
        <ol className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.title} className="border-t-2 border-foreground pt-7">
              <span className="qe-numeral text-sm text-orange-600 dark:text-orange-400" aria-hidden>
                0{step.step}
              </span>
              <h3 className={`${RF.h3} mt-3 text-foreground`}>{step.title}</h3>
              <p className={`${RF.body} mt-2 text-muted-foreground`}>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted-foreground">
          {isAr
            ? "رفيقي أداة لتعزيز المنهجية: الأولويات المقترحة هي محاور عمل ملموسة لمساعدتك على التفوق في المقابلات الشفوية."
            : isEn
                ? "Rafi9i is a methodological booster: recommended priorities are concrete focus points to boost your impact in oral interviews."
                : "Rafi9i est un outil de renforcement méthodologique : les priorités suggérées par Rafi sont des axes de travail concrets pour booster ton impact aux oraux et réussir ton intégration."}
        </p>
      </section>

      {/* CTA */}
      <section className="mt-16">
        <h2 className={`${RF.h2} max-w-2xl text-foreground`}>
          {isAr
            ? "جاهز لاكتشاف نقاط قوتك مع رافي؟"
            : isEn
                ? "Ready to measure your key assets with Rafi?"
                : "Prêt à mesurer tes atouts avec Rafi ?"}
        </h2>
        <p className={`${RF.lead} mt-4 max-w-xl text-muted-foreground`}>
          {isAr
            ? "التقييم الأساسي يحدد مجاناً أولويتك الأولى في المهارات الشخصية."
            : isEn
                ? "The basic assessment maps your first soft-skill priority for free."
                : "L'évaluation de base cartographie gratuitement ta première priorité de soft skills."}
        </p>
        <Link href={PRODUCT_ROUTES.register} className={`${RF.btnStd} ${RF.btnInk} mt-10 w-full sm:w-auto`}>
          {isAr ? "اكتشف مهاراتي الأساسية" : isEn ? "Discover My Key Skills" : "Découvrir mes compétences clés"}
          <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
        </Link>
        <p className="mt-4 text-xs text-muted-foreground">{t("footer.disclaimer")}</p>
      </section>
    </PageContainer>
  );
}
