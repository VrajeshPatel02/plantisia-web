"use client";

import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { CheckmarkCircle02Icon, Cancel01Icon, CheckmarkBadge01Icon, PackageDeliveredIcon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";

type PaymentResultContentProps = {
  status: "success" | "failed";
  orderId: string;
  orderNumber: string;
  total: number;
  message?: string;
  verificationPending?: boolean;
};

const money = (value: number) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export function PaymentResultContent({ status, orderId, orderNumber, total, message, verificationPending = false }: PaymentResultContentProps) {
  const succeeded = status === "success";

  return <MotionConfig reducedMotion="user">
    <main className="mx-auto flex min-h-[62vh] w-full max-w-[760px] items-center px-5 py-12 sm:px-6 lg:px-10">
      <motion.section initial={{ opacity: 0, y: 14, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35, ease: "easeOut" }} className="w-full rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-10">
        <div className="text-center">
          <span className={`mx-auto grid size-20 place-items-center rounded-full ${succeeded ? "bg-primary-light text-primary-dark" : "bg-error/10 text-error"}`}>
            <HugeiconsIcon icon={succeeded ? CheckmarkCircle02Icon : Cancel01Icon} size={48} />
          </span>
          <p className={`mt-5 text-xs font-bold tracking-[0.12em] ${succeeded ? "text-primary-dark" : "text-error"}`}>
            {succeeded ? "PAYMENT CONFIRMED" : verificationPending ? "PAYMENT STATUS" : "PAYMENT NOT COMPLETED"}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            {succeeded ? "Order placed!" : verificationPending ? "We couldn’t confirm your payment" : "Your payment didn’t go through"}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
            {succeeded
              ? "Your payment was verified and your order is confirmed. We’ll keep you updated on its journey."
              : verificationPending
                ? "Your payment may still be processing. Please contact support with your order number before trying again."
                : message || "Your order is saved, but the payment was not completed. You can securely try again."}
          </p>
        </div>

        <div className="mt-8 rounded-2xl bg-background p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Order identifier</p>
              <p className="mt-1 text-lg font-bold text-text-primary">{orderNumber || `#${orderId}`}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{succeeded ? "Amount paid" : "Order total"}</p>
              <p className="mt-1 text-lg font-bold text-text-primary">{money(total)}</p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 border-t border-divider pt-4 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2 text-text-secondary">
              <HugeiconsIcon icon={succeeded ? CheckmarkBadge01Icon : PackageDeliveredIcon} size={18} className={succeeded ? "text-primary-dark" : "text-text-muted"} />
              <span>{succeeded ? "Order confirmed" : "Order saved securely"}</span>
            </div>
            <p className="text-text-secondary sm:text-right">Order ID: <span className="font-medium text-text-primary">#{orderId}</span></p>
          </div>
        </div>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          {succeeded ? <Button nativeButton={false} render={<Link href="/shop" />} className="h-11 rounded-full px-6">Continue shopping<HugeiconsIcon icon={ArrowRight01Icon} size={17} /></Button> : verificationPending ? <Button nativeButton={false} render={<Link href="/" />} className="h-11 rounded-full px-6">Return to home</Button> : <Button nativeButton={false} render={<Link href="/checkout?retryPayment=1" />} className="h-11 rounded-full px-6">Try payment again<HugeiconsIcon icon={ArrowRight01Icon} size={17} /></Button>}
          {!succeeded && !verificationPending && <Button nativeButton={false} variant="outline" render={<Link href="/cart" />} className="h-11 rounded-full px-6">Back to bag</Button>}
        </div>
        {!succeeded && <p className="mt-5 text-center text-xs text-text-muted">No payment will be captured unless Razorpay confirms it.</p>}
      </motion.section>
    </main>
  </MotionConfig>;
}
