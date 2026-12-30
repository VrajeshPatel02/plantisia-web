export function PaymentResultFallback() {
  return <main className="mx-auto flex min-h-[62vh] w-full max-w-[760px] items-center px-5 py-12 sm:px-6 lg:px-10">
    <section aria-label="Loading payment details" className="w-full rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-10">
      <div className="mx-auto size-20 animate-pulse rounded-full bg-surface-variant" />
      <div className="mx-auto mt-5 h-3 w-36 animate-pulse rounded-full bg-surface-variant" />
      <div className="mx-auto mt-3 h-9 w-72 max-w-full animate-pulse rounded-lg bg-surface-variant" />
      <div className="mx-auto mt-3 h-4 w-full max-w-lg animate-pulse rounded-lg bg-surface-variant" />
      <div className="mt-8 h-32 animate-pulse rounded-2xl bg-background" />
    </section>
  </main>;
}
