"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft01Icon, ArrowRight01Icon, CheckmarkCircle02Icon, Cancel01Icon, LockKeyIcon, Tag01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type CartItem = {
  id: number;
  productVariantId: number;
  variantLabel: string | null;
  productName: string;
  primaryImageUrl: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  stockInsufficient: boolean;
};
type Cart = { items: CartItem[]; totalItemCount: number; totalPrice: number };
type Address = {
  id: number;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
};
type AddressForm = Omit<Address, "id" | "isDefault">;
type CouponResult = { valid: boolean; code: string; discountAmount: number; message?: string };
type Order = { id: number; orderNumber: string; subtotal: number; discount: number; shippingFee: number; totalAmount: number };
type PaymentOrder = { paymentId: number; orderId: number; orderNumber: string; razorpayOrderId: string; razorpayKeyId: string; amount: number; currency: string };
type CheckoutStep = 0 | 1 | 2 | 3;
type PageState = "loading" | "ready" | "signed-out" | "empty" | "error";

type RazorpayResult = { razorpayPaymentId: string; razorpayOrderId: string; razorpaySignature: string };
type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpayResult) => void | Promise<void>;
  modal: { ondismiss: () => void };
};
declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void; on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void };
  }
}

const money = (value: number) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const emptyCart: Cart = { items: [], totalItemCount: 0, totalPrice: 0 };
const steps = ["Contact", "Shipping address", "Delivery", "Payment"] as const;
const pendingOrderStorageKey = "plantisia_pending_checkout_order";

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits.slice(-10);
}

async function responseData<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "Something went wrong. Please try again.");
  return data as T;
}

function CheckoutInput({ id, label, value, onChange, type = "text", autoComplete, required = true, inputMode }: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  inputMode?: "email" | "tel" | "text" | "numeric";
}) {
  return <div className="grid gap-2">
    <Label htmlFor={id} className="text-sm text-text-primary">{label}</Label>
    <input id={id} type={type} value={value} required={required} autoComplete={autoComplete} inputMode={inputMode} onChange={(event) => onChange(event.target.value)} className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text-primary outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
  </div>;
}

function CheckoutPhoneInput({ id, value, onChange, required = true }: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return <div className="grid gap-2">
    <Label htmlFor={id} className="text-sm text-text-primary">Phone number</Label>
    <div className="flex h-11 overflow-hidden rounded-xl border border-border bg-surface transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
      <span aria-label="India country code" className="inline-flex shrink-0 items-center border-r border-border px-3.5 text-sm font-medium text-text-secondary">+91</span>
      <input id={id} type="tel" autoComplete="tel-national" inputMode="numeric" pattern="[0-9]{10}" maxLength={14} value={value} required={required} onChange={(event) => onChange(normalizePhone(event.target.value).slice(0, 10))} className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-sm text-text-primary outline-none" />
    </div>
  </div>;
}

export function CheckoutPageContent() {
  const router = useRouter();
  const paymentFailureHandled = useRef(false);
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [pageState, setPageState] = useState<PageState>("loading");
  const [activeStep, setActiveStep] = useState<CheckoutStep>(0);
  const [completed, setCompleted] = useState<boolean[]>([false, false, false, false]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [addressId, setAddressId] = useState<number | null>(null);
  const [addingAddress, setAddingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<AddressForm>({ fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "" });
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<CouponResult | null>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState("");
  const [standardDelivery, setStandardDelivery] = useState(true);
  const [loading, setLoading] = useState(false);
  const [razorpayReady, setRazorpayReady] = useState(false);
  const [error, setError] = useState("");
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);

  const selectedAddress = addresses.find((address) => address.id === addressId) ?? null;
  const discountAmount = Math.min(cart.totalPrice, Math.max(0, coupon?.discountAmount ?? pendingOrder?.discount ?? 0));
  const estimatedTotal = Math.max(0, cart.totalPrice - discountAmount);

  const loadCheckout = useCallback(async () => {
    setPageState("loading");
    setError("");
    try {
      const [cartResponse, addressResponse, sessionResponse] = await Promise.all([
        fetch("/api/cart", { cache: "no-store" }),
        fetch("/api/checkout/addresses", { cache: "no-store" }),
        fetch("/api/session/me", { cache: "no-store" }),
      ]);
      if (cartResponse.status === 401 || addressResponse.status === 401) {
        setPageState("signed-out");
        return;
      }
      const [cartData, addressData, sessionData] = await Promise.all([
        responseData<Cart>(cartResponse),
        responseData<Address[]>(addressResponse),
        sessionResponse.json().catch(() => ({})),
      ]);
      const normalizedCart = { ...emptyCart, ...cartData, items: Array.isArray(cartData.items) ? cartData.items : [] };
      setCart(normalizedCart);
      setAddresses(Array.isArray(addressData) ? addressData : []);
      const user = sessionData?.user as { name?: string | null; email?: string | null; phoneNumber?: string | null } | null;
      const displayName = user?.name ?? "";
      const userPhone = normalizePhone(user?.phoneNumber ?? "");
      setCustomerName(displayName);
      setEmail(user?.email ?? "");
      setPhone(userPhone);
      setAddressForm((current) => ({ ...current, fullName: current.fullName || displayName, phone: current.phone || userPhone }));
      if (new URLSearchParams(window.location.search).get("retryPayment") === "1") {
        try {
          const savedOrder = sessionStorage.getItem(pendingOrderStorageKey);
          if (savedOrder) setPendingOrder(JSON.parse(savedOrder) as Order);
        } catch {
          sessionStorage.removeItem(pendingOrderStorageKey);
        }
      }
      const preferredAddress = (Array.isArray(addressData) ? addressData : []).find((address) => address.isDefault) ?? addressData?.[0];
      setAddressId(preferredAddress?.id ?? null);
      setPageState(normalizedCart.items.length ? "ready" : "empty");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Checkout couldn’t be loaded.");
      setPageState("error");
    }
  }, []);

  useEffect(() => { void loadCheckout(); }, [loadCheckout]);

  function markComplete(step: CheckoutStep) {
    setCompleted((current) => current.map((value, index) => index === step ? true : value));
  }

  function continueContact() {
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError("Enter a valid email address."); return; }
    if (!/^\d{10}$/.test(normalizePhone(phone))) { setError("Enter a 10-digit phone number."); return; }
    setPhone(normalizePhone(phone));
    setAddressForm((current) => ({ ...current, fullName: current.fullName || customerName, phone: normalizePhone(phone) }));
    markComplete(0);
    setActiveStep(1);
  }

  async function continueAddress() {
    setError("");
    setLoading(true);
    try {
      let chosenId = addressId;
      if (addingAddress) {
        if (!addressForm.fullName.trim() || !addressForm.line1.trim() || !addressForm.city.trim() || !addressForm.state.trim() || !/^\d{5,6}$/.test(addressForm.postalCode)) {
          throw new Error("Complete the required address fields and enter a valid postal code.");
        }
        const response = await fetch("/api/checkout/addresses", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...addressForm, phone: normalizePhone(phone), isDefault: addresses.length === 0 }),
        });
        const created = await responseData<Address>(response);
        setAddresses((current) => [created, ...current]);
        chosenId = created.id;
        setAddressId(created.id);
        setAddingAddress(false);
      }
      if (!chosenId) throw new Error("Choose or add a delivery address.");
      markComplete(1);
      setActiveStep(2);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The delivery address couldn’t be saved.");
    } finally { setLoading(false); }
  }

  function continueDelivery() {
    if (!standardDelivery) return;
    setError("");
    markComplete(2);
    setActiveStep(3);
  }

  async function applyCoupon() {
    setCouponError("");
    setCouponMessage("");
    if (!couponInput.trim()) { setCouponError("Enter a coupon code."); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/checkout/coupons", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, orderSubtotal: cart.totalPrice }),
      });
      const result = await responseData<CouponResult>(response);
      if (!result.valid) { setCouponError(result.message || "This coupon can’t be applied to your order."); return; }
      setCoupon(result);
      setCouponInput(result.code);
      setCouponMessage(result.message || `${result.code} applied. You save ${money(result.discountAmount)}.`);
    } catch (reason) {
      setCouponError(reason instanceof Error ? reason.message : "The coupon couldn’t be checked.");
    } finally { setLoading(false); }
  }

  async function payNow() {
    setError("");
    if (!selectedAddress) { setError("Choose a shipping address before payment."); setActiveStep(1); return; }
    if (!window.Razorpay) { setError("Secure payment is still loading. Please try again in a moment."); return; }
    setLoading(true);
    try {
      let order = pendingOrder;
      if (!order) {
        const orderResponse = await fetch("/api/checkout/orders", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ shippingAddressId: selectedAddress.id, couponCode: coupon?.code ?? null }),
        });
        order = await responseData<Order>(orderResponse);
        setPendingOrder(order);
        sessionStorage.setItem(pendingOrderStorageKey, JSON.stringify(order));
      }
      const paymentResponse = await fetch("/api/checkout/payments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const payment = await responseData<PaymentOrder>(paymentResponse);
      setLoading(false);
      const razorpay = new window.Razorpay({
        key: payment.razorpayKeyId,
        amount: payment.amount,
        currency: payment.currency,
        order_id: payment.razorpayOrderId,
        name: "Plantisia",
        description: `Order ${payment.orderNumber}`,
        prefill: { name: selectedAddress.fullName || customerName, email, contact: `+91${phone}` },
        theme: { color: "#348b59" },
        handler: async (result) => {
          setLoading(true);
          setError("");
          try {
            const verifyResponse = await fetch("/api/checkout/payments/verify", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ razorpayPaymentId: result.razorpayPaymentId, razorpayOrderId: result.razorpayOrderId, razorpaySignature: result.razorpaySignature }),
            });
            await responseData<unknown>(verifyResponse);
            sessionStorage.removeItem(pendingOrderStorageKey);
            window.dispatchEvent(new CustomEvent("plantisia-cart-change", { detail: { totalItemCount: 0 } }));
            const successQuery = new URLSearchParams({ number: order.orderNumber, total: String(order.totalAmount) });
            router.push(`/orders/success/${order.id}?${successQuery.toString()}`);
          } catch (reason) {
            redirectToPaymentFailure(reason instanceof Error ? reason.message : "Payment was received, but confirmation couldn’t be completed. Contact support with your order number.", order, false);
          } finally { setLoading(false); }
        },
        modal: { ondismiss: () => redirectToPaymentFailure("Payment wasn’t completed. Your order is saved; you can try again securely.", order) },
      });
      paymentFailureHandled.current = false;
      razorpay.on("payment.failed", (result) => redirectToPaymentFailure(result.error?.description || "Payment failed. Please try another method.", order));
      razorpay.open();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Checkout couldn’t be started.");
      setLoading(false);
    }
  }

  function redirectToPaymentFailure(message: string, order: Order, canRetry = true) {
    if (paymentFailureHandled.current) return;
    paymentFailureHandled.current = true;
    const query = new URLSearchParams({
      orderId: String(order.id),
      number: order.orderNumber,
      total: String(order.totalAmount),
      message: message.slice(0, 240),
      ...(canRetry ? {} : { verification: "1" }),
    });
    router.push(`/payment/failed?${query.toString()}`);
  }

  const addressSummary = useMemo(() => selectedAddress ? `${selectedAddress.fullName}, ${selectedAddress.line1}${selectedAddress.line2 ? `, ${selectedAddress.line2}` : ""}, ${selectedAddress.city}, ${selectedAddress.state} ${selectedAddress.postalCode}` : "Choose a delivery address", [selectedAddress]);

  return <>
    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" onLoad={() => setRazorpayReady(true)} onError={() => setError("Secure payment couldn’t be loaded. Refresh the page and try again.")} />
    <main className="mx-auto min-h-[60vh] w-full max-w-[1280px] px-5 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-divider pb-5 sm:mb-10">
        <div><Link href="/cart" className="mb-3 inline-flex items-center gap-1.5 text-sm text-text-secondary transition hover:text-primary-dark"><HugeiconsIcon icon={ArrowLeft01Icon} size={17} />Back to bag</Link><h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">Checkout</h1></div>
        <div className="inline-flex items-center gap-2 text-xs text-text-secondary"><HugeiconsIcon icon={LockKeyIcon} size={16} className="text-primary-dark" />Secure checkout</div>
      </header>

      {pageState === "loading" && <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]"><div className="h-[520px] animate-pulse rounded-3xl bg-surface-variant" /><div className="h-[360px] animate-pulse rounded-3xl bg-surface-variant" /></div>}
      {pageState === "signed-out" && <section className="rounded-3xl border border-border bg-surface px-6 py-14 text-center"><h2 className="text-xl font-semibold text-text-primary">Sign in to continue</h2><p className="mt-2 text-sm text-text-secondary">Your checkout uses your saved cart and delivery addresses.</p><Button nativeButton={false} render={<Link href="/login?returnTo=%2Fcheckout" />} className="mt-5 rounded-full">Sign in</Button></section>}
      {pageState === "empty" && <section className="rounded-3xl border border-border bg-surface px-6 py-14 text-center"><h2 className="text-xl font-semibold text-text-primary">Your bag is empty</h2><p className="mt-2 text-sm text-text-secondary">Add a plant to your bag before checkout.</p><Button nativeButton={false} render={<Link href="/shop" />} className="mt-5 rounded-full">Explore plants</Button></section>}
      {pageState === "error" && <section className="rounded-3xl border border-border bg-surface px-6 py-14 text-center"><h2 className="text-xl font-semibold text-text-primary">Checkout couldn’t load</h2><p role="alert" className="mt-2 text-sm text-text-secondary">{error}</p><Button type="button" onClick={() => void loadCheckout()} className="mt-5 rounded-full">Try again</Button></section>}

      {pageState === "ready" && <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <section aria-labelledby="checkout-heading" className="min-w-0">
          <h2 id="checkout-heading" className="sr-only">Checkout steps</h2>
          {error && <p role="alert" className="mb-4 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">{error}</p>}
          <div className="overflow-hidden rounded-3xl border border-border bg-surface">
            {steps.map((title, index) => {
              const stepIndex = index as CheckoutStep;
              const isOpen = activeStep === stepIndex;
              const isDone = completed[stepIndex];
              const recap = stepIndex === 0 ? `${email} · +91 ${phone}` : stepIndex === 1 ? addressSummary : stepIndex === 2 ? "Standard plant delivery" : "Razorpay · secure online payment";
              return <section key={title} className="border-b border-divider last:border-0">
                <div className="flex items-start gap-3 px-5 py-5 sm:px-7">
                  <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold ${isDone ? "border-primary bg-primary text-white" : isOpen ? "border-primary text-primary-dark" : "border-border text-text-muted"}`}>{isDone ? <HugeiconsIcon icon={CheckmarkCircle02Icon} size={17} /> : index + 1}</span>
                  <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-4"><h3 className={`font-semibold ${isOpen || isDone ? "text-text-primary" : "text-text-secondary"}`}>{title}</h3>{isDone && !isOpen && <button type="button" disabled={Boolean(pendingOrder)} onClick={() => { setActiveStep(stepIndex); setError(""); }} className="text-sm font-medium text-primary-dark underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50">Edit</button>}</div>
                    {!isOpen && isDone && <p className="mt-1 line-clamp-2 text-sm text-text-secondary">{recap}</p>}
                    <div aria-hidden={!isOpen} inert={!isOpen} className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"}`}>
                      <div className="min-h-0 overflow-hidden">
                        <div className="pt-5">
                        {stepIndex === 0 && <div className="grid gap-4 sm:grid-cols-2">
                          <CheckoutInput id="checkout-email" label="Email address" type="email" autoComplete="email" inputMode="email" value={email} onChange={setEmail} />
                          <CheckoutPhoneInput id="checkout-phone" value={phone} onChange={setPhone} />
                          <p className="text-xs leading-relaxed text-text-secondary sm:col-span-2">We’ll use these details for delivery updates and your order confirmation.</p>
                          <Button type="button" onClick={continueContact} className="h-11 rounded-xl sm:col-span-2 sm:w-fit">Continue to shipping <HugeiconsIcon icon={ArrowRight01Icon} size={17} /></Button>
                        </div>}

                        {stepIndex === 1 && <div className="grid gap-4">
                          {addresses.map((address) => <label key={address.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${addressId === address.id && !addingAddress ? "border-primary bg-primary-light/50" : "border-border hover:border-primary/50"}`}>
                            <input type="radio" name="shipping-address" checked={addressId === address.id && !addingAddress} onChange={() => { setAddressId(address.id); setAddingAddress(false); }} className="mt-1 size-4 accent-primary" />
                            <span className="min-w-0 text-sm"><span className="font-semibold text-text-primary">{address.fullName}</span>{address.isDefault && <span className="ml-2 rounded-full bg-primary-light px-2 py-0.5 text-[10px] font-semibold text-primary-dark">Default</span>}<span className="mt-1 block leading-relaxed text-text-secondary">{address.line1}{address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} {address.postalCode}</span><span className="mt-1 block text-xs text-text-secondary">+91 {normalizePhone(address.phone)}</span></span>
                          </label>)}
                          <button type="button" onClick={() => { setAddingAddress(true); setAddressId(null); setAddressForm((current) => ({ ...current, fullName: current.fullName || customerName, phone })); }} className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${addingAddress || addresses.length === 0 ? "border-primary bg-primary-light/50 text-text-primary" : "border-dashed border-border text-primary-dark hover:border-primary"}`}>+ Add a new delivery address</button>
                          {addingAddress && <div className="grid gap-4 rounded-2xl bg-background p-4 sm:grid-cols-2">
                            <CheckoutInput id="address-name" label="Full name" autoComplete="name" value={addressForm.fullName} onChange={(value) => setAddressForm((current) => ({ ...current, fullName: value }))} />
                            <CheckoutPhoneInput id="address-phone" value={phone} onChange={(value) => { setPhone(value); setAddressForm((current) => ({ ...current, phone: value })); }} />
                            <div className="sm:col-span-2"><CheckoutInput id="address-line1" label="Address" autoComplete="address-line1" value={addressForm.line1} onChange={(value) => setAddressForm((current) => ({ ...current, line1: value }))} /></div>
                            <div className="sm:col-span-2"><CheckoutInput id="address-line2" label="Apartment, suite, landmark (optional)" autoComplete="address-line2" required={false} value={addressForm.line2 ?? ""} onChange={(value) => setAddressForm((current) => ({ ...current, line2: value }))} /></div>
                            <CheckoutInput id="address-city" label="City" autoComplete="address-level2" value={addressForm.city} onChange={(value) => setAddressForm((current) => ({ ...current, city: value }))} />
                            <CheckoutInput id="address-state" label="State" autoComplete="address-level1" value={addressForm.state} onChange={(value) => setAddressForm((current) => ({ ...current, state: value }))} />
                            <CheckoutInput id="address-postal" label="Postal code" autoComplete="postal-code" inputMode="numeric" value={addressForm.postalCode} onChange={(value) => setAddressForm((current) => ({ ...current, postalCode: value.replace(/\D/g, "").slice(0, 6) }))} />
                          </div>}
                          <Button type="button" disabled={loading || (!addingAddress && !addressId)} onClick={() => void continueAddress()} className="h-11 rounded-xl sm:w-fit">{loading ? "Saving address…" : "Continue to delivery"}<HugeiconsIcon icon={ArrowRight01Icon} size={17} /></Button>
                        </div>}

                        {stepIndex === 2 && <div className="grid gap-4">
                          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-primary bg-primary-light/50 p-4">
                            <input type="radio" name="delivery-method" checked={standardDelivery} onChange={() => setStandardDelivery(true)} className="mt-1 size-4 accent-primary" />
                            <span className="flex-1"><span className="block text-sm font-semibold text-text-primary">Standard plant delivery</span><span className="mt-1 block text-xs leading-relaxed text-text-secondary">Delivery method and fee are confirmed by the order service for your address.</span></span><span className="text-xs font-semibold text-text-secondary">Standard</span>
                          </label>
                          <Button type="button" onClick={continueDelivery} className="h-11 rounded-xl sm:w-fit">Continue to payment <HugeiconsIcon icon={ArrowRight01Icon} size={17} /></Button>
                        </div>}

                        {stepIndex === 3 && <div className="grid gap-5">
                          <div className="rounded-2xl border border-primary bg-primary-light/50 p-4">
                            <div className="flex items-start gap-3"><span className="mt-0.5 grid size-5 place-items-center rounded-full border border-primary"><span className="size-2.5 rounded-full bg-primary" /></span><div><p className="text-sm font-semibold text-text-primary">Razorpay secure checkout</p><p className="mt-1 text-xs leading-relaxed text-text-secondary">Pay with the methods available in Razorpay, including UPI, cards and net banking.</p></div></div>
                          </div>
                          <div className="rounded-2xl border border-border p-4">
                            <div className="flex items-center gap-2"><HugeiconsIcon icon={Tag01Icon} size={18} className="text-primary-dark" /><h4 className="text-sm font-semibold text-text-primary">Have a coupon?</h4></div>
                            <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); void applyCoupon(); }}>
                              <input aria-label="Coupon code" value={couponInput} onChange={(event) => setCouponInput(event.target.value.toUpperCase())} disabled={Boolean(coupon) || Boolean(pendingOrder)} placeholder="Enter code" className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm uppercase text-text-primary outline-none placeholder:normal-case placeholder:text-text-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:opacity-60" />
                              {coupon ? <Button type="button" variant="outline" disabled={Boolean(pendingOrder)} onClick={() => { setCoupon(null); setCouponInput(""); setCouponMessage(""); setCouponError(""); }}>Remove</Button> : <Button type="submit" variant="outline" disabled={loading || Boolean(pendingOrder) || !couponInput.trim()} className="rounded-xl">Apply</Button>}
                            </form>
                            {couponMessage && <p role="status" className="mt-2 text-xs font-medium text-primary-dark">{couponMessage}</p>}
                            {couponError && <p role="alert" className="mt-2 text-xs text-error">{couponError}</p>}
                          </div>
                          <div className="flex items-start gap-2 text-xs leading-relaxed text-text-secondary"><HugeiconsIcon icon={LockKeyIcon} size={15} className="mt-0.5 shrink-0 text-primary-dark" />Your payment is encrypted and processed by Razorpay. Plantisia doesn’t store your card details.</div>
                          <Button type="button" disabled={loading || !razorpayReady || !selectedAddress || cart.items.some((item) => item.stockInsufficient)} onClick={() => void payNow()} className="h-12 rounded-xl text-base font-semibold">
                            {loading ? "Preparing secure payment…" : pendingOrder ? `Pay ${money(pendingOrder.totalAmount)}` : `Pay ${money(estimatedTotal)}`}
                          </Button>
                          {!razorpayReady && <p className="text-center text-xs text-text-muted">Loading secure payment…</p>}
                        </div>}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>;
            })}
          </div>
        </section>

        <aside className="rounded-3xl border border-border bg-surface p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-text-primary">Your order <span className="text-sm font-normal text-text-secondary">({cart.totalItemCount})</span></h2>
          <ul className="mt-5 grid gap-4">
            {cart.items.map((item) => <li key={item.id} className="flex gap-3">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-surface-variant">{item.primaryImageUrl ? <Image src={item.primaryImageUrl} alt={item.productName} fill unoptimized sizes="64px" className="object-cover" /> : <span aria-hidden="true" className="grid h-full place-items-center text-2xl text-primary-dark">✿</span>}</div>
              <div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-medium text-text-primary">{item.productName}</p><p className="mt-1 text-xs text-text-secondary">{item.variantLabel ? `${item.variantLabel} · ` : ""}Qty {item.quantity}</p></div>
              <p className="shrink-0 text-sm font-semibold text-text-primary">{money(item.lineTotal)}</p>
            </li>)}
          </ul>
          <dl className="mt-5 grid gap-3 border-t border-divider pt-4 text-sm">
            <div className="flex justify-between gap-3 text-text-secondary"><dt>Subtotal</dt><dd className="font-medium text-text-primary">{money(pendingOrder?.subtotal ?? cart.totalPrice)}</dd></div>
            {discountAmount > 0 && <div className="flex justify-between gap-3 text-primary-dark"><dt>Coupon{coupon?.code ? ` · ${coupon.code}` : " discount"}</dt><dd>−{money(discountAmount)}</dd></div>}
            <div className="flex justify-between gap-3 text-text-secondary"><dt>Shipping</dt><dd>{pendingOrder ? money(pendingOrder.shippingFee) : "Calculated after address"}</dd></div>
            <div className="flex justify-between gap-3 border-t border-divider pt-4 text-base font-semibold text-text-primary"><dt>Total</dt><dd>{money(pendingOrder?.totalAmount ?? estimatedTotal)}</dd></div>
            {!pendingOrder && <p className="text-xs leading-relaxed text-text-secondary">Final delivery fees and applicable taxes are confirmed by the order service.</p>}
          </dl>
        </aside>
      </div>}
    </main>
  </>;
}
