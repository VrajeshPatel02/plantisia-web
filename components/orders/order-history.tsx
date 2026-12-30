"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, PackageIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

type OrderItem = { id: number; productId: number; productNameSnapshot: string; variantLabelSnapshot?: string | null; quantity: number; unitPrice: number; lineTotal: number; productImageUrl?: string | null };
type Order = { id: number; orderNumber: string; status: string; paymentStatus: string; subtotal: number; discount: number; shippingFee: number; totalAmount: number; items: OrderItem[]; createdAt: string; shippingAddress?: { fullName?: string; line1?: string; line2?: string; city?: string; state?: string; postalCode?: string; phone?: string } | null };
type PageResponse = { content?: Order[]; totalElements?: number; totalPages?: number; number?: number; size?: number };

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

function prettyStatus(value: string) { return value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()); }
function statusStyle(value: string) {
  const status = value.toLowerCase();
  if (/(delivered|complete|paid)/.test(status)) return "bg-primary-light text-primary-dark";
  if (/(cancel|fail|refund)/.test(status)) return "bg-accent/10 text-accent";
  return "bg-butter-yellow/40 text-text-primary";
}
function progressForStatus(value: string) {
  const status = value.toLowerCase();
  if (/(cancel|fail|refund)/.test(status)) return 0;
  if (/(deliver|complete)/.test(status)) return 4;
  if (/(out_for_delivery|out for delivery)/.test(status)) return 3;
  if (/(ship|transit|dispatch)/.test(status)) return 2;
  return 1;
}
function isInProgress(order: Order) { return !/(cancel|fail|refund|deliver|complete)/i.test(order.status); }
function statusHeadline(status: string) {
  if (/(cancel|fail|refund)/i.test(status)) return "This order needs attention";
  if (/(deliver|complete)/i.test(status)) return "Your plants have arrived";
  if (/(out_for_delivery|out for delivery)/i.test(status)) return "Your order is out for delivery";
  if (/(ship|transit|dispatch)/i.test(status)) return "Your order is on its way";
  if (/(process|confirm|paid)/i.test(status)) return "Your order is being prepared";
  return "Your order is confirmed";
}

export function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selected, setSelected] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true); setError("");
      fetch(`/api/orders?page=${page}&size=10`, { cache: "no-store" })
        .then(async (response) => {
          const body = await response.json().catch(() => null);
          if (!response.ok) throw new Error(body?.message || "Unable to load your orders.");
          return body as PageResponse;
        })
        .then((data) => {
          if (!active) return;
          setOrders(Array.isArray(data.content) ? data.content : []);
          setTotalPages(data.totalPages ?? 0); setTotalElements(data.totalElements ?? data.content?.length ?? 0);
        })
        .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load your orders."); })
        .finally(() => { if (active) setLoading(false); });
    }, 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [page, reloadKey]);

  const activeOrder = useMemo(() => orders.find(isInProgress) ?? null, [orders]);
  const earlierOrders = useMemo(() => orders.filter((order) => order.id !== activeOrder?.id), [orders, activeOrder]);
  const openOrder = async (order: Order) => {
    setSelected(order); setDetailLoading(true);
    try {
      const response = await fetch(`/api/orders/${order.id}`, { cache: "no-store" });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || "Unable to load order details.");
      setSelected(data as Order);
    } catch {
      setSelected(order);
    } finally { setDetailLoading(false); }
  };

  return <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
    <header className="mb-7 flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-end">
      <div><p className="text-sm text-text-secondary">Your account</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">Your orders</h1></div>
      <p className="text-sm text-text-secondary">{totalElements} {totalElements === 1 ? "order" : "orders"}</p>
    </header>

    {loading ? <div className="grid gap-4" aria-label="Loading orders">{[0, 1, 2].map((index) => <div key={index} className="h-48 animate-pulse rounded-3xl border border-border bg-card" />)}</div>
      : error ? <div role="alert" className="rounded-3xl border border-accent/30 bg-card p-6 text-text-secondary"><p>{error}</p>{/sign in/i.test(error) ? <Button nativeButton={false} render={<Link href="/login?redirect=/orders" />} className="mt-4 rounded-full">Sign in to view orders</Button> : <Button onClick={() => setReloadKey((value) => value + 1)} variant="outline" className="mt-4 rounded-full">Try again</Button>}</div>
      : orders.length === 0 ? <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 text-center"><span className="grid size-14 place-items-center rounded-full bg-primary-light text-primary"><HugeiconsIcon icon={PackageIcon} size={26} /></span><h2 className="mt-4 text-xl font-semibold text-text-primary">No orders yet</h2><p className="mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">Your purchases will appear here once you place an order.</p><Button nativeButton={false} render={<Link href="/shop" />} className="mt-5 rounded-full">Explore plants<HugeiconsIcon icon={ArrowRight01Icon} size={17} /></Button></div>
      : <div className="space-y-10">
        {activeOrder && <section aria-labelledby="active-order-title" className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
            <div className="flex min-w-0 gap-4 sm:gap-5">
              {activeOrder.items?.[0]?.productImageUrl ? <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-surface-variant sm:size-24"><Image src={activeOrder.items[0].productImageUrl} alt={activeOrder.items[0].productNameSnapshot} fill unoptimized sizes="96px" className="object-cover" /></div> : <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-primary-light text-primary sm:size-24"><HugeiconsIcon icon={PackageIcon} size={30} /></span>}
              <div className="min-w-0"><p className="text-sm text-text-secondary">Latest order · {activeOrder.orderNumber}</p><h2 id="active-order-title" className="mt-1 text-xl font-semibold text-text-primary sm:text-2xl">{statusHeadline(activeOrder.status)}</h2><p className="mt-2 line-clamp-2 text-sm text-text-secondary">{activeOrder.items?.[0]?.productNameSnapshot}{(activeOrder.items?.length ?? 0) > 1 ? ` and ${activeOrder.items!.length - 1} more item${activeOrder.items!.length > 2 ? "s" : ""}` : ""}</p></div>
            </div>
            <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-end"><span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(activeOrder.status)}`}>{prettyStatus(activeOrder.status)}</span><Button variant="outline" onClick={() => void openOrder(activeOrder)} className="h-10 rounded-full">View order<HugeiconsIcon icon={ArrowRight01Icon} size={17} /></Button></div>
          </div>
          {progressForStatus(activeOrder.status) > 0 ? <div className="border-t border-border px-5 py-6 sm:px-7">
            <div className="relative"><div className="absolute left-2 right-2 top-2.5 h-0.5 bg-border sm:left-3 sm:right-3" /><div className="absolute left-2 top-2.5 h-0.5 bg-primary transition-[width] duration-1000 ease-out motion-reduce:transition-none sm:left-3" style={{ width: `calc((100% - 1.5rem) * ${(progressForStatus(activeOrder.status) - 1) / 3})` }} />
              <ol className="relative grid grid-cols-4">{["Ordered", "Preparing", "On the way", "Delivered"].map((step, index) => { const complete = index < progressForStatus(activeOrder.status); const current = index === progressForStatus(activeOrder.status) - 1; return <li key={step} className={`flex flex-col items-start gap-2 text-xs sm:text-sm ${complete || current ? "text-text-primary" : "text-text-secondary"}`}><span className={`grid size-5 place-items-center rounded-full border-2 bg-card transition-colors duration-500 ${complete ? "border-primary bg-primary text-white" : current ? "border-primary text-primary" : "border-border text-transparent"}`} aria-hidden="true">{complete ? "✓" : ""}</span><span>{step}</span></li>; })}</ol>
            </div><p className="mt-5 text-sm text-text-secondary">Order placed {dateFormat.format(new Date(activeOrder.createdAt))} · Total {currency.format(activeOrder.totalAmount)}</p>
          </div> : <div className="border-t border-border px-5 py-4 text-sm text-accent sm:px-7">We’ll show delivery progress here when it becomes available.</div>}
        </section>}

        {earlierOrders.length > 0 && <section aria-labelledby="earlier-orders-title"><div className="mb-4 flex items-end justify-between gap-4"><div><h2 id="earlier-orders-title" className="text-xl font-semibold text-text-primary">Earlier orders</h2><p className="mt-1 text-sm text-text-secondary">Your previous Plantisia purchases.</p></div></div>
          <div className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">{earlierOrders.map((order) => <article key={order.id} className="flex flex-col gap-4 px-4 py-4 transition-colors hover:bg-surface-variant/40 sm:flex-row sm:items-center sm:px-5">
            {order.items?.[0]?.productImageUrl ? <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-surface-variant"><Image src={order.items[0].productImageUrl} alt={order.items[0].productNameSnapshot} fill unoptimized sizes="64px" className="object-cover" /></div> : <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-primary-light text-primary"><HugeiconsIcon icon={PackageIcon} size={24} /></span>}
            <div className="min-w-0 flex-1"><p className="font-medium text-text-primary">{order.items?.[0]?.productNameSnapshot ?? `Order ${order.orderNumber}`}{(order.items?.length ?? 0) > 1 ? ` + ${order.items!.length - 1} more` : ""}</p><p className="mt-1 text-sm text-text-secondary">{order.orderNumber} · {dateFormat.format(new Date(order.createdAt))}</p></div>
            <div className="flex items-center justify-between gap-4 sm:justify-end"><span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(order.status)}`}>{prettyStatus(order.status)}</span><span className="min-w-20 text-right text-sm font-semibold text-text-primary">{currency.format(order.totalAmount)}</span><Button variant="ghost" onClick={() => void openOrder(order)} aria-label={`View order ${order.orderNumber}`} className="rounded-full text-primary hover:text-primary-dark">View<HugeiconsIcon icon={ArrowRight01Icon} size={17} /></Button></div>
          </article>)}</div></section>}
      </div>}

    {totalPages > 1 && <nav aria-label="Order history pages" className="mt-8 flex items-center justify-center gap-4"><Button variant="outline" disabled={page === 0 || loading} onClick={() => setPage((value) => Math.max(0, value - 1))} className="rounded-full">Previous</Button><span className="text-sm text-text-secondary">Page {page + 1} of {totalPages}</span><Button variant="outline" disabled={page + 1 >= totalPages || loading} onClick={() => setPage((value) => value + 1)} className="rounded-full">Next</Button></nav>}

    <Sheet open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }}><SheetContent side="right" className="w-[min(100vw,520px)] overflow-y-auto bg-background sm:max-w-[520px]">
      {selected && <><SheetHeader className="border-b border-border px-6 py-5 pr-14"><SheetTitle className="text-xl">Order {selected.orderNumber}</SheetTitle><SheetDescription>Placed {dateFormat.format(new Date(selected.createdAt))}</SheetDescription></SheetHeader>
        <div className="space-y-6 p-6">{detailLoading && <p role="status" className="text-sm text-text-secondary">Loading order details…</p>}<div className="flex items-center justify-between gap-4"><span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(selected.status)}`}>{prettyStatus(selected.status)}</span><span className="text-sm text-text-secondary">Payment: {prettyStatus(selected.paymentStatus)}</span></div>
          <section><h3 className="mb-3 font-semibold">Items</h3><div className="divide-y divide-border rounded-2xl border border-border px-4">{selected.items?.map((item) => <div key={item.id} className="flex items-center justify-between gap-4 py-4"><div><p className="font-medium">{item.productNameSnapshot}</p><p className="mt-1 text-sm text-text-secondary">{item.variantLabelSnapshot ? `${item.variantLabelSnapshot} · ` : ""}Qty {item.quantity}</p></div><p className="shrink-0 text-sm">{currency.format(item.lineTotal)}</p></div>)}</div></section>
          {selected.shippingAddress && <section><h3 className="mb-2 font-semibold">Delivery address</h3><p className="text-sm leading-relaxed text-text-secondary">{selected.shippingAddress.fullName}<br />{selected.shippingAddress.line1}{selected.shippingAddress.line2 ? `, ${selected.shippingAddress.line2}` : ""}<br />{selected.shippingAddress.city}, {selected.shippingAddress.state} {selected.shippingAddress.postalCode}{selected.shippingAddress.phone ? <><br />{selected.shippingAddress.phone}</> : null}</p></section>}
          <section className="space-y-2 rounded-2xl border border-border p-4 text-sm"><div className="flex justify-between"><span className="text-text-secondary">Subtotal</span><span>{currency.format(selected.subtotal)}</span></div><div className="flex justify-between"><span className="text-text-secondary">Discount</span><span>−{currency.format(selected.discount)}</span></div><div className="flex justify-between"><span className="text-text-secondary">Delivery</span><span>{currency.format(selected.shippingFee)}</span></div><div className="flex justify-between border-t border-border pt-3 text-base font-semibold"><span>Total</span><span>{currency.format(selected.totalAmount)}</span></div></section>
        </div></>}
      </SheetContent></Sheet>
  </main>;
}
