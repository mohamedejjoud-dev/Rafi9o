/**
 * Rafi9i — Login page (Developer 2)
 * Includes a one-click demo account for presentations, password toggle, and error handling.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Sparkles } from "lucide-react";
import AuthShell from "@/components/shared/AuthShell";
import { RF } from "@/components/design/space";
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
  shineCls,
  focusCls,
} from "@/components/auth/auth-ui";
import { login, useRedirectIfAuthenticated } from "@/lib/auth-client";
import { DEMO_CREDENTIALS } from "@/lib/mocks";
import { ApiError, type UserProfile } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

/** Validation messages are translation keys, translated at render time. */
const schema = z.object({
  email: z.string().min(1, "pub.auth.err.emailRequired").email("pub.auth.err.emailInvalid"),
  password: z.string().min(1, "pub.auth.err.passwordRequired"),
});
type Values = z.infer<typeof schema>;

export default function LoginPage() {
  useRedirectIfAuthenticated();
  const router = useRouter();
  const { t } = useI18n();
  const form = useForm<Values>({ defaultValues: { email: "", password: "" } });
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState<"form" | "demo" | null>(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const goToNext = (user: UserProfile) =>
    router.push(user.onboardingCompleted ? "/dashboard" : "/onboarding");

  const onSubmit = form.handleSubmit((values) => {
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) =>
        form.setError(String(issue.path[0]) as keyof Values, {
          message: issue.message.startsWith("pub.") ? t(issue.message) : issue.message,
        })
      );
      return;
    }
    setBusy("form");
    setFormError("");
    login(values)
      .then((user) => {
        // Space SubmitButton success check, then the real redirect.
        setSuccess(true);
        window.setTimeout(() => goToNext(user), 600);
      })
      .catch((e: unknown) => {
        if (e instanceof ApiError) {
          if (e.fieldErrors && Object.keys(e.fieldErrors).length > 0) {
            Object.entries(e.fieldErrors).forEach(([field, messages]) => {
              if (field in values) {
                form.setError(field as keyof Values, { message: messages[0] });
              }
            });
            setBusy(null);
            return;
          }
          if (e.status === 401 || e.code === "unauthorized") {
            form.setError("password", {
              message: t("pub.auth.err.passwordIncorrect") || "The password is incorrect or the account was not found.",
            });
            setBusy(null);
            return;
          }
        }
        const msg = e instanceof Error ? e.message : t("pub.auth.err.loginFailed");
        if (!msg.toLowerCase().includes("given data was invalid")) {
          setFormError(msg);
        } else {
          form.setError("password", {
            message: t("pub.auth.err.passwordIncorrect") || "The password is incorrect.",
          });
        }
        setBusy(null);
      });
  });

  const demoLogin = () => {
    setBusy("demo");
    setFormError("");
    login(DEMO_CREDENTIALS)
      .then(goToNext)
      .catch((e: unknown) => {
        setFormError(e instanceof Error ? e.message : t("pub.auth.err.demoFailed"));
        setBusy(null);
      });
  };

  return (
    <AuthShell>
      <h2 className={headingCls}>{t("login.title")}</h2>
      <p className={leadCls}>{t("login.welcomeBack")}</p>
      <form onSubmit={onSubmit} className="mt-10 space-y-8" noValidate>
        <div>
          <label htmlFor="login-email" className={labelCls}>
            {t("login.email")}
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            className={inputCls}
            placeholder={t("auth.emailPlaceholder")}
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className={fieldErrorCls} role="alert">
              {form.formState.errors.email.message?.startsWith("pub.")
                ? t(form.formState.errors.email.message)
                : form.formState.errors.email.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="login-password" className={labelCls}>
            {t("login.password")}
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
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
        </div>
        {formError && (
          <p role="alert" className={errorBannerCls}>
            {formError}
          </p>
        )}
        <AuthSubmitButton busy={busy === "form" && !success} success={success} disabled={busy !== null} className="w-full">
          {t("login.connect")}
        </AuthSubmitButton>
      </form>
      <div className={`mt-12 border-t ${hairlineCls} pt-8`}>
        <p className="text-sm font-extrabold text-[#111613] dark:text-[#eef1ea]">
          {t("login.demoAccount")}
        </p>
        <p className={`mt-1 text-sm ${bodyCls}`}>
          {DEMO_CREDENTIALS.email} — {t("login.demoText")}
        </p>
        <button
          type="button"
          onClick={demoLogin}
          disabled={busy !== null}
          className={`${RF.btnStd} ${shineCls} ${focusCls} mt-4 cursor-pointer bg-[#111613] text-[#f5f6f3] hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#eef1ea] dark:text-[#0e130f] dark:hover:bg-orange-500 dark:hover:text-[#0e130f]`}
        >
          <span className="relative z-[2] inline-flex items-center justify-center gap-2">
            {busy === "demo" ? (
              <Loader2
                className="h-4 w-4 animate-spin"
                style={{ animationDuration: "0.65s" }}
                aria-hidden
              />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden />
            )}
            {t("login.demoButton")}
          </span>
        </button>
      </div>
      <p className={`mt-8 text-sm ${bodyCls}`}>
        {t("login.noAccount")}{" "}
        <Link href="/auth/register" className={linkCls}>
          {t("login.createAccount")}
        </Link>
      </p>
    </AuthShell>
  );
}
