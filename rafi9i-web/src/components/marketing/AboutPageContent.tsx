"use client";

import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageContainer from "@/components/shared/PageContainer";
import { RF } from "@/components/design/space";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import PageHeader from "@/components/design/PageHeader";
import RafiLogo from "@/components/ui/RafiLogo";
import { SpaceMotionStyles, SpaceReveal } from "@/components/marketing/space-motion";
import { useRef, useState, type ReactNode } from "react";

const STACK_CSS = `
.pub-stack{position:relative;isolation:isolate}
.pub-stack::before,.pub-stack::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;transition:transform .45s cubic-bezier(.34,1.25,.64,1)}
.pub-stack::before{background:#e85a17;transform:rotate(1.15deg) translate(6px,7px)}
.pub-stack::after{background:#d8ded0;transform:rotate(-.8deg) translate(-5px,9px)}
.dark .pub-stack::after{background:#263126}
@media(hover:hover) and (pointer:fine){.pub-stack:hover::before{transform:rotate(.35deg) translate(3px,4px)}.pub-stack:hover::after{transform:rotate(-.25deg) translate(-2px,5px)}}
@media(max-width:40rem){.pub-stack::before{transform:rotate(.7deg) translate(4px,5px)}.pub-stack::after{transform:rotate(-.5deg) translate(-3px,6px)}}
.pub-bend{transform:perspective(1100px) rotateX(var(--bx,0deg)) rotateY(var(--by,0deg));transition:transform .45s cubic-bezier(.34,1.25,.64,1);transform-style:preserve-3d;will-change:transform}
.pub-bend[data-bending="true"]{transition:transform .12s ease-out}
@media(prefers-reduced-motion:reduce){.pub-stack::before,.pub-stack::after,.pub-bend{transition:none!important}}
`;

/** Space Bend: pointer-driven perspective tilt (max 2.2deg here). */
function Bend({ children, max = 2.2 }: { children: ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [bending, setBending] = useState(false);
  return (
    <div
      ref={ref}
      data-bending={bending}
      className="pub-bend"
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty("--by", `${(px * max * 2).toFixed(2)}deg`);
        el.style.setProperty("--bx", `${(-py * max * 2).toFixed(2)}deg`);
        setBending(true);
      }}
      onPointerLeave={() => {
        const el = ref.current;
        if (el) { el.style.setProperty("--bx", "0deg"); el.style.setProperty("--by", "0deg"); }
        setBending(false);
      }}
    >
      {children}
    </div>
  );
}

import { useI18n } from "@/lib/i18n";
import { useSession } from "@/lib/auth-client";

/**
 * About page — 1:1 with space AboutPage: PageShell header (05), ink
 * definition panel (one sentence, responsive fox), is / is-not columns,
 * one auto-width CTA. No other sections.
 */
export default function AboutPageContent() {
  const { t, locale, dir } = useI18n();
  const { session } = useSession();

  const isAr = locale === "ar";
  const isEn = locale === "en";
  const pick = (fr: string, en: string, ar: string) => (isAr ? ar : isEn ? en : fr);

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
      <SpaceMotionStyles />
      <style>{STACK_CSS}</style>
      <Breadcrumbs
        items={[
          { name: pick("Accueil", "Home", "الرئيسية"), path: "/" },
          { name: pick("À propos", "About", "عن المنصة"), path: "/about" },
        ]}
      />

      <PageHeader
        index="05"
        title={pick(
          "Trop d'élèves choisissent leur voie par défaut.",
          "Too many students choose their path by default.",
          "يختار العديد من التلاميذ مسارهم صدفة.",
        )}
        description={pick(
          "Faute de repères, beaucoup suivent la voie suggérée sans savoir si elle leur correspond. Rafi9i change la donne.",
          "Without clear guidance, many follow the suggested track without knowing if it fits. Rafi9i changes that.",
          "بسبب غياب التوجيه، يسلك الكثيرون شعباً لا تعبر عن إمكانياتهم. رفيقي يغير المعادلة.",
        )}
      />

      <SpaceReveal variant="diagonal" className="mt-14">
      <Bend>
        <div className="pub-stack relative rounded-[1.25rem]">
          <div className={`${RF.panel} ${RF.panelBg} relative overflow-hidden`}>
            <div className="relative flex items-end gap-4 sm:gap-8">
              <p
                className={`${RF.h3} ${RF.onPanel} min-w-0 flex-1 font-extrabold ![font-family:inherit] ![font-stretch:normal] dark:text-[#eef1ea] sm:text-[1.75rem] sm:leading-[1.3]`}
              >
                {pick(
                  "Rafi9i est une plateforme d'orientation, de soft skills et de préparation aux concours, pensée pour les lycéens et étudiants du Maroc.",
                  "Rafi9i is a platform for orientation, soft skills and contest preparation, built for Moroccan high schoolers and students.",
                  "رفيقي منصة للتوجيه الأكاديمي وتطوير المهارات الشخصية والتحضير للمباريات، صُممت لتلاميذ وطلاب المغرب.",
                )}
              </p>
              <span className="pointer-events-none -mb-12 shrink-0 self-end sm:-mb-16" aria-hidden>
                <RafiLogo iconOnly size={224} className="hrp-peek h-32 w-32 object-contain sm:h-48 sm:w-48" />
              </span>
            </div>
          </div>
        </div>
      </Bend>
      </SpaceReveal>

      <div className="mt-14 grid gap-x-12 gap-y-12 md:grid-cols-2">
        <article className="border-t-2 border-foreground pt-7">
          <h3 className={`${RF.h3} text-foreground`}>
            {pick("Ce qu'est Rafi9i", "What Rafi9i is", "ما تمثله منصة رفيقي")}
          </h3>
          <ul className="mt-5 space-y-4">
            {isItems.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[#333b31] dark:text-[#dde1d8]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </article>
        <article className="border-t border-[#bcc7ae] pt-7 dark:border-[#4f6049]">
          <h3 className={`${RF.h3} text-foreground`}>
            {pick("Ce que Rafi9i n'est pas", "What Rafi9i is not", "ما ليس رفيقي")}
          </h3>
          <ul className="mt-5 space-y-4">
            {isNotItems.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[#333b31] dark:text-[#dde1d8]">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-[#67735e] dark:text-[#a9b59e]" strokeWidth={3} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </article>
      </div>

      <Link
        href={session ? "/assessment/basic" : PRODUCT_ROUTES.register}
        className={`${RF.btnStd} ${RF.btnInk} hrp-btn group mt-12`}
      >
        {t("cta.button")}
        <ArrowRight className="h-5 w-5 transition-transform duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px] motion-reduce:transition-none" aria-hidden />
      </Link>
    </PageContainer>
  );
}
