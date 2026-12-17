/**
 * Rafi9i — Register page with pre-registration email verification (Developer 2)
 * Features:
 * - Real-time password requirement validation (8+ chars, letters, numbers, match)
 * - Password visibility toggles (eye / eye-off)
 * - Pre-registration email verification code sent via real SMTP
 * - 6-digit verification code entry with resend cooldown timer
 * - Clear field-level errors (no generic "The given data was invalid" message)
 * - Exact "This email is already registered. Please sign in." error handling
 */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Check, Mail, ArrowLeft, RefreshCw } from "lucide-react";
import AuthShell from "@/components/shared/AuthShell";
import {
  AuthSubmitButton,
  EyeToggle,
  bodyCls,
  errorBannerCls,
  fieldErrorCls,
  hairlineCls,
  headingCls,
  inputCls,
  labelCls,
  leadCls,
  linkCls,
  mutedCls,
} from "@/components/auth/auth-ui";
import { register, sendVerificationCode, useRedirectIfAuthenticated } from "@/lib/auth-client";
import { ApiError } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

/** Validation schema for Step 1 (account info) */
const step1Schema = z
  .object({
    name: z.string().trim().min(2, "pub.auth.err.nameRequired"),
    email: z.string().trim().min(1, "pub.auth.err.emailRequired").email("pub.auth.err.emailInvalid"),
    password: z
      .string()
      .min(8, "pub.auth.err.passwordMin")
      .regex(/[a-zA-Z]/, "pub.auth.err.passwordLetters")
      .regex(/[0-9]/, "pub.auth.err.passwordNumbers"),
    confirm: z.string().min(1, "pub.auth.err.confirmRequired"),
  })
  .refine((v) => v.password === v.confirm, {
    message: "pub.auth.err.mismatch",
    path: ["confirm"],
  });

type Step1Values = z.infer<typeof step1Schema>;

export default function RegisterPage() {
  useRedirectIfAuthenticated();
  const router = useRouter();
  const { t } = useI18n();

  // Wizard step: 1 = Enter credentials, 2 = Enter verification code
  const [step, setStep] = useState<1 | 2>(1);

  // Password visibility (Space: one toggle drives both fields)
  const [showPassword, setShowPassword] = useState(false);

  // Verification state
  const [verificationCode, setVerificationCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [codeSentAlert, setCodeSentAlert] = useState(false);

  // Form handling
  const form = useForm<Step1Values>({
    defaultValues: { name: "", email: "", password: "", confirm: "" },
    mode: "onChange",
  });
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  const watchedPassword = form.watch("password") || "";
  const watchedConfirm = form.watch("confirm") || "";
  const watchedEmail = form.watch("email") || "";
  const watchedName = form.watch("name") || "";

  // Password checklist rules
  const hasMinLength = watchedPassword.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(watchedPassword);
  const hasNumber = /[0-9]/.test(watchedPassword);
  const passwordsMatch = watchedConfirm.length > 0 && watchedConfirm === watchedPassword;

  // Countdown timer for resending code
  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  /** Step 1 submit: validates info, sends verification code via SMTP */
  const onStep1Submit = form.handleSubmit(async (values) => {
    const parsed = step1Schema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const fieldName = String(issue.path[0]) as keyof Step1Values;
        form.setError(fieldName, {
          message: issue.message.startsWith("pub.") ? t(issue.message) : issue.message,
        });
      });
      return;
    }

    setBusy(true);
    setFormError("");
    setCodeSentAlert(false);

    try {
      await sendVerificationCode({
        email: values.email.trim(),
        name: values.name.trim(),
      });

      setCountdown(60);
      setCodeSentAlert(true);
      // Space SubmitButton success check, then the code step.
      setSuccess(true);
      window.setTimeout(() => {
        setStep(2);
        setSuccess(false);
        setBusy(false);
      }, 600);
    } catch (e: unknown) {
      if (e instanceof ApiError && e.fieldErrors) {
        let hasFieldErrors = false;
        Object.entries(e.fieldErrors).forEach(([field, messages]) => {
          let targetField: keyof Step1Values | null = null;
          if (field === "email") targetField = "email";
          else if (field === "name") targetField = "name";
          else if (field === "password") targetField = "password";
          else if (field === "confirm" || field === "password_confirmation") targetField = "confirm";

          if (targetField) {
            hasFieldErrors = true;
            let msg = messages[0];
            const lowerMsg = (msg || "").toLowerCase();
            if (
              targetField === "email" &&
              (lowerMsg.includes("already") ||
                lowerMsg.includes("déjà") ||
                lowerMsg.includes("مسجل") ||
                lowerMsg.includes("unique") ||
                lowerMsg.includes("taken"))
            ) {
              msg = "This email is already registered. Please sign in.";
            } else if (
              targetField === "confirm" &&
              (lowerMsg.includes("match") ||
                lowerMsg.includes("correspond") ||
                lowerMsg.includes("متطابق"))
            ) {
              msg = t("pub.auth.err.mismatch") || "The password confirmation does not match.";
            }
            form.setError(targetField, { message: msg });
          }
        });

        // Never display the generic "The given data was invalid" message
        if (!hasFieldErrors) {
          const rawMsg = e.message || "";
          if (!rawMsg.toLowerCase().includes("given data was invalid")) {
            setFormError(rawMsg);
          } else {
            setFormError(t("pub.auth.err.registerFailed"));
          }
        }
      } else {
        const rawMsg = e instanceof Error ? e.message : t("pub.auth.err.registerFailed");
        if (!rawMsg.toLowerCase().includes("given data was invalid")) {
          setFormError(rawMsg);
        } else {
          setFormError(t("pub.auth.err.registerFailed"));
        }
      }
      setBusy(false);
    }
  });

  /** Resend verification code */
  const handleResendCode = async () => {
    if (countdown > 0 || busy) return;
    setBusy(true);
    setCodeError("");
    setFormError("");
    setCodeSentAlert(false);

    try {
      await sendVerificationCode({
        email: watchedEmail.trim(),
        name: watchedName.trim(),
      });
      setCountdown(60);
      setCodeSentAlert(true);
    } catch (e: unknown) {
      const rawMsg = e instanceof Error ? e.message : t("pub.auth.err.registerFailed");
      if (!rawMsg.toLowerCase().includes("given data was invalid")) {
        setFormError(rawMsg);
      }
    } finally {
      setBusy(false);
    }
  };

  /** Step 2 submit: verifies code and creates account */
  const onStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = verificationCode.trim();

    if (!cleanCode) {
      setCodeError(t("pub.auth.err.codeRequired"));
      return;
    }
    if (cleanCode.length !== 6 || !/^\d{6}$/.test(cleanCode)) {
      setCodeError(t("pub.auth.err.codeLength"));
      return;
    }

    setBusy(true);
    setCodeError("");
    setFormError("");

    try {
      await register({
        name: watchedName.trim(),
        email: watchedEmail.trim(),
        password: watchedPassword,
        password_confirmation: watchedConfirm,
        verification_code: cleanCode,
      });

      // Space SubmitButton success check, then the real redirect.
      setSuccess(true);
      window.setTimeout(() => router.push("/onboarding"), 600);
    } catch (e: unknown) {
      if (e instanceof ApiError && e.fieldErrors?.verification_code) {
        setCodeError(e.fieldErrors.verification_code[0]);
      } else {
        const rawMsg = e instanceof Error ? e.message : t("pub.auth.err.codeInvalid");
        if (!rawMsg.toLowerCase().includes("given data was invalid")) {
          setCodeError(rawMsg);
        } else {
          setCodeError(t("pub.auth.err.codeInvalid"));
        }
      }
      setBusy(false);
    }
  };

  const passwordRules = [
    { ok: hasMinLength, label: t("auth.register.pwdRule.min") },
    { ok: hasLetter, label: t("auth.register.pwdRule.letter") },
    { ok: hasNumber, label: t("auth.register.pwdRule.number") },
    { ok: passwordsMatch, label: t("auth.register.pwdRule.match") },
  ];

  return (
    <AuthShell>
      <h2 className={headingCls}>
        {step === 1 ? t("auth.register.title") : t("auth.register.step2")}
      </h2>
      <p className={leadCls}>
        {step === 1 ? (
          t("auth.register.welcome")
        ) : (
          <>
            {t("auth.register.step2Desc")}{" "}
            <span className="font-extrabold text-[#111613] dark:text-[#eef1ea]">
              {watchedEmail}
            </span>
          </>
        )}
      </p>

      {/* Steps indicator (web-only: the Space register is one step,
          the real flow adds the email-code step) */}
      <div className="mt-4 flex items-center gap-2 text-xs">
        <span
          className={`flex items-center gap-1 font-bold ${
            step === 1
              ? "text-orange-700 dark:text-orange-300"
              : "text-[#3e4a41] dark:text-[#93b29b]"
          }`}
        >
          {step === 2 && <Check className="h-3 w-3" strokeWidth={3} aria-hidden />}
          1. {t("auth.register.step1")}
        </span>
        <span className={mutedCls} aria-hidden>
          •
        </span>
        <span
          className={`font-bold ${
            step === 2 ? "text-orange-700 dark:text-orange-300" : mutedCls
          }`}
        >
          2. {t("auth.register.step2")}
        </span>
      </div>

      {/* Global form error banner (for system/network errors only) */}
      {formError && (
        <p role="alert" className={`${errorBannerCls} mt-8`}>
          {formError}
        </p>
      )}

      {/* ================= STEP 1: ACCOUNT DETAILS ================= */}
      {step === 1 ? (
        <form onSubmit={onStep1Submit} className="mt-10 space-y-8" noValidate>
          <div>
            <label htmlFor="reg-name" className={labelCls}>
              {t("auth.register.name")}
            </label>
            <input
              id="reg-name"
              autoComplete="name"
              className={inputCls}
              placeholder={t("auth.register.namePlaceholder")}
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className={fieldErrorCls} role="alert">
                {form.formState.errors.name.message?.startsWith("pub.")
                  ? t(form.formState.errors.name.message)
                  : form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="reg-email" className={labelCls}>
              {t("auth.register.email")}
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              className={inputCls}
              placeholder={t("auth.register.emailPlaceholder")}
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <p
                className={`${fieldErrorCls} flex flex-wrap items-center gap-1`}
                role="alert"
              >
                <span>
                  {form.formState.errors.email.message?.startsWith("pub.")
                    ? t(form.formState.errors.email.message)
                    : form.formState.errors.email.message}
                </span>
                {(form.formState.errors.email.message?.includes("already registered") ||
                  form.formState.errors.email.message?.includes("déjà") ||
                  form.formState.errors.email.message?.includes("مسجل")) && (
                  <Link href="/auth/login" className={`${linkCls} underline`}>
                    {t("auth.register.signIn")}
                  </Link>
                )}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="reg-password" className={labelCls}>
              {t("auth.register.password")}
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className={`${inputCls} pe-11`}
                {...form.register("password")}
              />
              <EyeToggle
                show={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />
            </div>
            {form.formState.errors.password && (
              <p className={fieldErrorCls} role="alert">
                {form.formState.errors.password.message?.startsWith("pub.")
                  ? t(form.formState.errors.password.message)
                  : form.formState.errors.password.message}
              </p>
            )}
            <ul className="mt-3 grid grid-cols-2 gap-1.5">
              {passwordRules.map((r) => (
                <li
                  key={r.label}
                  className={`flex items-center gap-1.5 text-xs font-semibold ${
                    r.ok
                      ? "text-[#3e4a41] dark:text-[#93b29b]"
                      : mutedCls
                  }`}
                >
                  <Check
                    key={String(r.ok)}
                    className={`h-3.5 w-3.5 ${r.ok ? "rf9-pop-once" : ""}`}
                    strokeWidth={3}
                    aria-hidden
                  />
                  {r.label}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <label htmlFor="reg-confirm" className={labelCls}>
              {t("auth.register.confirm")}
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className={inputCls}
              {...form.register("confirm")}
            />
            {form.formState.errors.confirm && (
              <p className={fieldErrorCls} role="alert">
                {form.formState.errors.confirm.message?.startsWith("pub.")
                  ? t(form.formState.errors.confirm.message)
                  : form.formState.errors.confirm.message}
              </p>
            )}
          </div>
          <AuthSubmitButton busy={busy && !success} success={success} className="w-full">
            {t("auth.register.step1Btn")}
          </AuthSubmitButton>
        </form>
      ) : (
        /* ================= STEP 2: EMAIL VERIFICATION CODE =================
           No Space equivalent (demo register has no code step): same
           underline fields, pills and hairlines as step 1. */
        <form onSubmit={onStep2Submit} className="mt-10 space-y-8" noValidate>
          {/* Email recap row */}
          <div
            className={`flex items-center justify-between gap-4 border-y ${hairlineCls} py-5`}
          >
            <div className="flex items-center gap-2.5 text-sm">
              <Mail
                className="h-4 w-4 shrink-0 text-orange-700 dark:text-orange-300"
                aria-hidden
              />
              <div>
                <p className="font-extrabold text-[#111613] dark:text-[#eef1ea]">
                  {watchedEmail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setFormError("");
                setCodeError("");
              }}
              className={`flex shrink-0 cursor-pointer items-center gap-1 text-sm ${linkCls}`}
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
              {t("auth.register.editEmail")}
            </button>
          </div>

          {/* Code sent success banner */}
          {codeSentAlert && (
            <p className="flex items-center gap-2 rounded-[1.25rem] border border-[#93b29b]/60 bg-[#93b29b]/15 px-5 py-4 text-sm font-semibold text-[#3e4a41] dark:border-[#93b29b]/40 dark:bg-[#93b29b]/10 dark:text-[#93b29b]">
              <Check
                className="h-4 w-4 shrink-0 text-[#3e4a41] dark:text-[#93b29b]"
                strokeWidth={3}
                aria-hidden
              />
              <span>{t("auth.register.codeSentSuccess")}</span>
            </p>
          )}

          {/* 6-digit Code Input */}
          <div>
            <label htmlFor="verification_code" className={`${labelCls} text-center`}>
              {t("auth.register.code")}
            </label>
            <input
              id="verification_code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              dir="ltr"
              autoFocus
              maxLength={6}
              value={verificationCode}
              onChange={(e) => {
                const clean = e.target.value.replace(/\D/g, "").slice(0, 6);
                setVerificationCode(clean);
                if (codeError) setCodeError("");
              }}
              placeholder={t("auth.register.codePlaceholder")}
              className={`${inputCls} text-center text-2xl font-extrabold tracking-[0.4em] placeholder:tracking-[0.4em] sm:tracking-[0.5em] sm:placeholder:tracking-[0.5em]`}
            />
            {codeError && (
              <p className={`${fieldErrorCls} text-center`} role="alert">
                {codeError}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <AuthSubmitButton
              busy={busy && !success}
              success={success}
              disabled={verificationCode.length !== 6}
              className="w-full"
            >
              {t("auth.register.step2Btn")}
            </AuthSubmitButton>

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={handleResendCode}
                disabled={countdown > 0 || busy}
                className={`flex cursor-pointer items-center gap-1.5 py-2 text-sm font-bold transition-colors duration-200 hover:text-orange-700 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:text-orange-300 ${bodyCls}`}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`}
                  style={busy ? { animationDuration: "0.65s" } : undefined}
                  aria-hidden
                />
                {countdown > 0
                  ? t("auth.register.resendIn", { seconds: countdown })
                  : t("auth.register.resend")}
              </button>
            </div>
          </div>
        </form>
      )}

      {step === 1 && (
        <p className={`mt-6 text-sm ${bodyCls}`}>
          {t("auth.register.haveAccount")}{" "}
          <Link href="/auth/login" className={linkCls}>
            {t("auth.register.signIn")}
          </Link>
        </p>
      )}
    </AuthShell>
  );
}
