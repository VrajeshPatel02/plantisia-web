import { Suspense } from "react";
import { GoogleAuthCallback } from "@/components/auth/google-auth-callback";

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground"><p className="text-sm text-text-secondary">Finishing your sign-in…</p></main>}>
      <GoogleAuthCallback />
    </Suspense>
  );
}
