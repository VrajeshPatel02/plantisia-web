import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <Suspense fallback={<div className="h-[520px] w-full max-w-md animate-pulse rounded-3xl bg-surface-variant" />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
