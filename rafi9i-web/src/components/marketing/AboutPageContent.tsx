"use client";

import Link from "next/link";
import { ArrowRight, Bot, Calculator, Check, X } from "lucide-react";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageContainer from "@/components/shared/PageContainer";
import SectionTitle from "@/components/design/SectionTitle";
import { RF } from "@/components/design/space";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import PageHeader from "@/components/design/PageHeader";
import RafiFox from "@/components/mascot/RafiFox";
import { useI18n } from "@/lib/i18n";

export default function AboutPageContent() {
  const { t, locale, dir } = useI18n();

  const isAr = locale === "ar";
  const isEn = locale === "en";

  const breadcrumbHome = isAr ? "الرئيسية" : isEn ? "Home" : "Accueil";
  const breadcrumbAbout = isAr ? "عن المنصة" : isEn ? "About" : "À propos";

  const eyebrow = isAr ? "الرؤية والرسالة" : isEn ? "Vision & Mission" : "Vision & Mission";
  const title = isAr
    ? "انطلق رفيقي من واقع ملموس: في المغرب، يختار العديد من التلاميذ مسارهم صدفة."
    : isEn
      ? "Rafi9i was born from a simple fact: in Morocco, too many students choose their path by default."
      : "Rafi9i est né d'un constat simple : au Maroc, trop d'élèves choisissent leur voie par défaut.";

  const description = isAr
    ? "بسبب غياب التوجيه المبكر وضيق الوقت للاستكشاف، يسلك الكثيرون شعباً لا تعبر عن إمكانياتهم الحقيقية. رفيقي يغير المعادلة: نمنح كل تلميذ وطالب فضاءً ذكياً ومشجعاً لاكتشاف طاقاته وبناء مساره المستقبلي بمرافقة رافي."
    : isEn
      ? "Without clear guidance and time to explore, many follow default tracks without knowing if it fits them. Rafi9i changes that: giving every Moroccan high schooler and student a supportive, smart space to reveal their talents and chart their course with Rafi."
      : "Faute de repères clairs et de temps pour explorer, beaucoup suivent la voie suggérée sans savoir si elle leur correspond. Rafi9i change la donne : offrir à chaque lycéen et étudiant un espace bienveillant pour révéler ses talents et bâtir sa trajectoire avec Rafi.";

  const isItems = isAr
    ? [
        "مسار منظم: تشخيص أولي، دليل للمدارس العليا والجامعات بالمغرب، وخطة متابعة دقيقة.",
        "حساب موضوعي وشفاف: معايير واضحة تقارن ملفك بمتطلبات الشعب الأكاديمية.",
        "رفيق توجيه ذكي: رافي، يدعمك بتشجيع ومنهجية واضحة في كل مرحلة.",
        "أداة صريحة وشفافة: شرح دقيق للعتبات والمباريات بدون وعود زائفة أو خيالية.",
      ]
    : isEn
      ? [
          "A structured journey: diagnostic assessment, catalog of real Moroccan schools, roadmap & tracking.",
          "Deterministic scoring: clear, objective rules that match your profile to actual requirements.",
          "A friendly AI guide: Rafi, providing personalized guidance and encouragement.",
          "Complete transparency: realistic cutoffs and criteria explained without exaggerated claims.",
        ]
      : [
          "Un parcours structuré : diagnostic initial, catalogue d'écoles réelles au Maroc, roadmap et suivi.",
          "Un scoring déterministe : des règles claires et objectives qui comparent ton profil aux filières.",
          "Un compagnon d'orientation : Rafi, qui t'accompagne avec bienveillance et méthode.",
          "Un outil transparent : les seuils et critères sont expliqués sans promesses irréalistes.",
        ];

  const isNotItems = isAr
    ? [
        "وعد بالقبول التلقائي — مجهودك ومراجعتك هما مفتاح النجاح الأساسي.",
        "اختبار نفسي غامض أو غير علمي.",
        "مجرد لائحة عشوائية غير مصنفة للمؤسسات.",
        "خدمة حكومية رسمية: لا ندعي أي انتماء أو صفة رسمية.",
      ]
    : isEn
      ? [
          "A promise of guaranteed admission — your hard work and revision remain the key.",
          "An opaque or pseudo-scientific psychological test.",
          "A generic, unqualified list of establishments.",
          "An official state entity: no misleading governmental affiliation is claimed.",
        ]
      : [
          "Une promesse d'admission automatique — ton travail et tes révisions restent la clé.",
          "Un test psychologique opaque ou pseudo-scientifique.",
          "Une simple liste non qualifiée d'établissements.",
          "Un service officiel étatique : aucune affiliation trompeuse n'est revendiquée.",
        ];

  return (
    <PageContainer className={RF.pagepad} dir={dir}>
      <Breadcrumbs
        items={[
          { name: breadcrumbHome, path: "/" },
          { name: breadcrumbAbout, path: "/about" },
        ]}
      />

      <PageHeader index="05" eyebrow={eyebrow} title={title} description={description} />

      {/* What is Rafi9i */}
      <section aria-labelledby="definition-titre" className="mt-14">
        <div className="qe-stack relative rounded-[1.25rem]">
        <div className={`${RF.panel} ${RF.panelBg} relative overflow-hidden`}>
          <div className="relative flex items-end gap-4 sm:gap-8">
          <div className="min-w-0 flex-1">
          <h2 id="definition-titre" className="sr-only">
            {isAr ? "رفيقي في تعريف موجز" : isEn ? "Rafi9i in One Definition" : "Rafi9i, en une définition"}
          </h2>
          <p className={`${RF.h3} ${RF.onPanelDim} font-medium sm:text-[1.75rem] sm:leading-[1.3]`}>
            <strong className={`font-extrabold ${RF.onPanel}`}>
              {isAr
                ? "رفيقي منصة ويب للتوجيه الأكاديمي، وتطوير المهارات الشخصية، والتحضير للمباريات، صُممت خصيصاً لتلاميذ وطلاب المغرب."
                : isEn
                    ? "Rafi9i is a web platform for academic orientation, soft skills development, and contest preparation designed specifically for Moroccan high schoolers and students."
                    : "Rafi9i est une plateforme web d'orientation académique, de développement des soft skills et de préparation aux concours, conçue spécialement pour les lycéens et étudiants du Maroc."}
            </strong>{" "}
            {isAr
              ? "يجيب التلميذ على تقييم أساسي مجاني (12 سؤالاً دقيقاً)، ويحصل على أول تشخيص لنسب التوافق مع المدارس العليا والجامعات المغربية، ويستكشف خريطة الطريق ويتابع تطوره مع رافي من حسابه الخاص."
              : isEn
                  ? "Students complete a free basic assessment (12 questions), receive an initial affinity diagnostic with Moroccan grandes écoles and universities, explore the roadmap, and track their preparation with Rafi from their space."
                  : "L'élève répond à une évaluation de base gratuite (12 questions ciblées), obtient un premier diagnostic d'affinité avec les grandes écoles et universités marocaines, explore la roadmap et pilote sa progression avec Rafi depuis son espace personnel."}
          </p>
          </div>
          <span className="pointer-events-none -mb-12 shrink-0 self-end sm:-mb-16" aria-hidden>
            <RafiFox stage="welcome" mood="encouraging" size={192} decorative />
          </span>
          </div>
        </div>
        </div>
      </section>

      {/* Is / is not */}
      <section aria-labelledby="honnete-titre" className="mt-14 grid gap-x-12 gap-y-12 md:grid-cols-2">
        <article className="border-t-2 border-foreground pt-7">
          <h2 id="honnete-titre" className={`${RF.h3} text-foreground`}>
            {isAr ? "ما تمثله منصة رفيقي" : isEn ? "What Rafi9i is" : "Ce que Rafi9i est"}
          </h2>
          <ul className="mt-5 space-y-4">
            {isItems.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-foreground/85">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </article>
        <article className={`border-t ${RF.hairline} pt-7`}>
          <h2 className={`${RF.h3} text-foreground`}>
            {isAr ? "ما لا تمثله منصة رفيقي" : isEn ? "What Rafi9i is not" : "Ce que Rafi9i n'est pas"}
          </h2>
          <ul className="mt-5 space-y-4">
            {isNotItems.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-foreground/85">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={3} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* AI vs scoring */}
      <section aria-labelledby="ia-titre" className="mt-16">
        <SectionTitle
          title={isAr ? "دور الذكاء الاصطناعي وإطاره الأخلاقي" : isEn ? "The Role of AI & Ethical Framework" : "Le rôle de l'IA — et son cadre éthique"}
          description={
            isAr
              ? "نستخدم التحليل الذكي لإضاءة اختياراتك وتبسيط المعايير المعقدة، دون أن نقرر أبداً بالنيابة عنك."
              : isEn
                  ? "We use smart analysis to clarify your options and synthesize complex criteria, never to decide in your place."
                  : "Nous utilisons l'analyse intelligente pour éclairer tes choix et synthétiser des critères complexes, jamais pour décider à ta place."
          }
        />
        <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">
          <article className={`border-t ${RF.hairline} pt-7`}>
            <Calculator className="h-6 w-6 text-orange-600 dark:text-orange-400" aria-hidden />
            <h3 className={`${RF.h3} mt-4 text-foreground`}>
              {isAr ? "حساب موضوعي ومنهجي أولاً" : isEn ? "Deterministic scoring first" : "Un calcul déterministe d'abord"}
            </h3>
            <p className={`${RF.body} mt-2 max-w-xl text-muted-foreground`}>
              {isAr
                ? "يتم احتساب التوافق بين ملفك والشعب المغربية عبر قواعد واضحة وموزونة ومتحقق منها: نفس الإجابات تعطي دائماً نفس النتيجة الموضوعية."
                : isEn
                    ? "Compatibility between your profile and Moroccan fields is calculated via explicit, weighted, and verifiable rules: identical answers yield identical objective scores."
                    : "La compatibilité entre ton profil et les filières marocaines est calculée par des règles explicites, pondérées et vérifiables : mêmes réponses, même score objectif."}
            </p>
          </article>
          <article className={`border-t ${RF.hairline} pt-7`}>
            <Bot className="h-6 w-6 text-orange-600 dark:text-orange-400" aria-hidden />
            <h3 className={`${RF.h3} mt-4 text-foreground`}>
              {isAr ? "رافي للشرح والمرافقة" : isEn ? "Rafi to explain & counsel" : "Rafi pour expliquer et conseiller"}
            </h3>
            <p className={`${RF.body} mt-2 max-w-xl text-muted-foreground`}>
              {isAr
                ? "يشرح لك رافي نتائجك في صورة نصائح عملية، ويساعدك على التحضير لمراحل المباريات، ويكيف تشجيعه مع شعبة بكالوريتك (علوم رياضية، تجريبية، اقتصاد أو آداب)."
                : isEn
                    ? "Rafi explains your results with actionable guidance, helps you prepare for exam milestones, and tailors recommendations to your Bac stream."
                    : "Rafi t'explique tes résultats en conseils pratiques, t'aide à préparer les étapes de concours et adapte ses encouragements à ta filière de Bac (Sciences Maths, PC, SVT ou Éco)."}
            </p>
          </article>
        </div>
      </section>

      <Link href={PRODUCT_ROUTES.register} className={`${RF.btnStd} ${RF.btnInk} mt-12 w-full sm:w-auto`}>
        {t("cta.button")}
        <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
      </Link>
    </PageContainer>
  );
}
