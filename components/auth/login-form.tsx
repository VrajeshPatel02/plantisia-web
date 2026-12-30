"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { EyeIcon, EyeOffIcon, Leaf01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";

type Mode = "login" | "signup" | "verify" | "forgot" | "reset";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  function finishSignIn() {
    const requested = searchParams.get("returnTo") || "/";
    const destination = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/";
    router.replace(destination);
    router.refresh();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setPending(true);
    const form = new FormData(event.currentTarget);
    const formEmail = String(form.get("email") ?? "").trim();
    const formPassword = String(form.get("password") ?? "");

    try {
      if (mode === "forgot") {
        const response = await fetch("/api/session/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: formEmail }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "We couldn’t send a reset code.");
        setEmail(formEmail);
        setMode("reset");
        setNotice("If an account exists for this email, a password reset code is on its way.");
        return;
      }

      if (mode === "reset") {
        const code = String(form.get("code") ?? "").trim();
        const newPassword = String(form.get("newPassword") ?? "");
        if (newPassword !== String(form.get("confirmPassword") ?? "")) throw new Error("Passwords do not match.");

        const verifyResponse = await fetch("/api/session/verify-reset-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code }),
        });
        const verifyResult = await verifyResponse.json().catch(() => ({}));
        if (!verifyResponse.ok) throw new Error(verifyResult.message || "That reset code could not be accepted.");

        const resetResponse = await fetch("/api/session/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code, newPassword }),
        });
        const resetResult = await resetResponse.json().catch(() => ({}));
        if (!resetResponse.ok) throw new Error(resetResult.message || "We couldn’t reset your password.");
        setPassword("");
        setMode("login");
        setNotice("Your password has been reset. Sign in with your new password.");
        return;
      }

      if (mode === "verify") {
        const response = await fetch("/api/session/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code: String(form.get("code") ?? "").trim() }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "That verification code could not be accepted.");
        setMode("login");
        setNotice("Email verified. Sign in with your email and password to continue.");
        return;
      }

      if (mode === "login") {
        const response = await fetch("/api/session/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: formEmail, password: formPassword }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Email or password is incorrect.");
        finishSignIn();
        return;
      }

      const name = String(form.get("name") ?? "").trim();
      if (formPassword !== String(form.get("confirmPassword") ?? "")) throw new Error("Passwords do not match.");
      const response = await fetch("/api/session/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: formEmail, password: formPassword }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "We couldn’t create your account.");
      setEmail(formEmail);
      setPassword(formPassword);
      setMode("verify");
      setNotice("We sent a verification code to your email. Enter it below to activate your account.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  function continueWithGoogle() {
    window.location.assign("/api/session/google-start");
  }

  const isSignup = mode === "signup";
  const isVerify = mode === "verify";
  const isForgot = mode === "forgot";
  const isReset = mode === "reset";
  const isLogin = mode === "login";

  return (
    <div className="w-full max-w-md">
      <Link href="/" className="mx-auto mb-7 flex w-fit items-center gap-2 text-2xl font-extrabold tracking-tight text-text-primary">
        <HugeiconsIcon icon={Leaf01Icon} size={32} className="text-primary" /> Plantisia
      </Link>
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <header className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">{isVerify ? "Verify your email" : isForgot ? "Forgot password?" : isReset ? "Create a new password" : isSignup ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            {isVerify ? `Enter the verification code sent to ${email}.` : isForgot ? "Enter your email and we’ll send you a password reset code." : isReset ? `Choose a new password for ${email}.` : isSignup ? "Create an account to save your plants and keep track of orders." : "Sign in to your Plantisia account."}
          </p>
        </header>

        {!isVerify && !isForgot && !isReset && <>
          <Button type="button" variant="default" onClick={continueWithGoogle} disabled={pending} className="h-11 w-full rounded-lg bg-[#1F3A2E] text-white hover:bg-[#2D7A50]">
            <GoogleMark /> Continue with Google
          </Button>
          <div className="my-6 flex items-center gap-3 text-xs text-text-secondary"><span className="h-px flex-1 bg-border" />or continue with email<span className="h-px flex-1 bg-border" /></div>
        </>}

        <form onSubmit={submit} className="space-y-4">
          {isSignup && <label className="block"><span className="mb-1.5 block text-sm font-medium text-text-primary">Full name</span><input name="name" type="text" autoComplete="name" required maxLength={150} className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="Your name" /></label>}
          {!isVerify && !isReset && <label className="block"><span className="mb-1.5 block text-sm font-medium text-text-primary">Email</span><input name="email" type="email" autoComplete="email" required maxLength={255} value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="you@example.com" /></label>}
          {isVerify ? <label className="block"><span className="mb-1.5 block text-sm font-medium text-text-primary">Verification code</span><input name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={12} className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm tracking-[0.2em] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="Enter your code" /></label> : isReset ? <>
            <label className="block"><span className="mb-1.5 block text-sm font-medium text-text-primary">Reset code</span><input name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={12} className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm tracking-[0.2em] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="Enter your code" /></label>
            <PasswordField label="New password" name="newPassword" autoComplete="new-password" required minLength={8} maxLength={100} placeholder="At least 8 characters" />
            <PasswordField label="Confirm new password" name="confirmPassword" autoComplete="new-password" required minLength={8} maxLength={100} placeholder="Confirm your new password" />
          </> : !isForgot && <>
            <PasswordField label="Password" name="password" autoComplete={isSignup ? "new-password" : "current-password"} required minLength={8} maxLength={100} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" />
            {isSignup && <PasswordField label="Confirm password" name="confirmPassword" autoComplete="new-password" required minLength={8} maxLength={100} placeholder="Confirm your password" />}
          </>}

          {isLogin && <div className="-mt-1 text-right"><button type="button" onClick={() => { setMode("forgot"); setError(""); setNotice(""); }} className="text-sm font-semibold text-primary-dark underline underline-offset-4">Forgot password?</button></div>}

          {notice && <p role="status" className="rounded-lg bg-primary-light px-3 py-2.5 text-sm text-primary-dark">{notice}</p>}
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
          <Button type="submit" disabled={pending} className="h-11 w-full rounded-lg bg-[#1F3A2E] text-sm font-semibold text-white hover:bg-[#2D7A50] disabled:opacity-60">
            {pending ? "Please wait…" : isVerify ? "Verify email" : isForgot ? "Send reset code" : isReset ? "Reset password" : isSignup ? "Create account" : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          {isVerify ? <>Already verified? <button type="button" onClick={() => { setMode("login"); setNotice(""); }} className="font-semibold text-primary-dark underline underline-offset-4">Sign in</button></> : isForgot || isReset ? <><button type="button" onClick={() => { setMode("login"); setError(""); setNotice(""); }} className="font-semibold text-primary-dark underline underline-offset-4">Back to sign in</button>{isReset && <> · <button type="button" onClick={() => { setMode("forgot"); setError(""); setNotice(""); }} className="font-semibold text-primary-dark underline underline-offset-4">Send a new code</button></>}</> : <>{isSignup ? "Already have an account?" : "New to Plantisia?"} <button type="button" onClick={() => { setMode(isSignup ? "login" : "signup"); setError(""); setNotice(""); }} className="font-semibold text-primary-dark underline underline-offset-4">{isSignup ? "Sign in" : "Create an account"}</button></>}
        </p>
      </section>
      <p className="mt-5 text-center text-xs text-text-secondary">Secure sign in for your Plantisia account.</p>
    </div>
  );
}

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string };

function PasswordField({ label, className, ...inputProps }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-text-primary">{label}</span>
      <span className="relative block">
        <input
          {...inputProps}
          type={visible ? "text" : "password"}
          className={`h-11 w-full rounded-lg border border-border bg-background px-3 pr-12 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${className ?? ""}`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-1 inline-flex w-10 items-center justify-center rounded-md text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          <HugeiconsIcon icon={visible ? EyeOffIcon : EyeIcon} size={20} aria-hidden="true" />
        </button>
      </span>
    </label>
  );
}

function GoogleMark() {
  return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/></svg>;
}
