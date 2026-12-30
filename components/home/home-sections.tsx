import Image from "next/image";
import Link from "next/link";
import type { HomeCategory, HomeProduct } from "@/lib/home-data";
import { ProductCard15 } from "@/components/shop/product-card15";
import { FooterWordmark } from "@/components/prestigeui/footer-wordmark";
import type { FooterGroup } from "@/components/prestigeui/footer-ui";
import { Gift, HeartHandshake, PackageCheck, ShieldCheck, Sun, Wind } from "lucide-react";

const categoryColors = ["bg-primary-light", "bg-blush-peach", "bg-butter-yellow", "bg-soft-sky"];

export function SectionHeading({ title, href, action = "See all" }: { title: string; href: string; action?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">{title}</h2>
      <Link href={href} className="shrink-0 text-sm font-bold text-primary-dark hover:underline">{action} <span aria-hidden="true">→</span></Link>
    </div>
  );
}

export function CategoryRail({ categories }: { categories: HomeCategory[] }) {
  const visible = categories.filter((category) => category.parentId == null).slice(0, 10);
  if (!visible.length) return null;
  return (
    <div className="flex gap-5 overflow-x-auto rounded-3xl bg-soft-sky p-5 pb-6 sm:gap-7 sm:p-7">
      {visible.map((category, index) => (
        <Link key={category.id} href={`/shop?categoryId=${category.id}`} className="group flex w-[112px] shrink-0 flex-col items-center gap-3 text-center sm:w-[132px]">
          <span className={`relative grid size-24 place-items-center overflow-hidden rounded-full border border-primary/10 ${categoryColors[index % categoryColors.length]} transition group-hover:-translate-y-1 sm:size-28`}>
            {category.imageUrl ? <Image src={category.imageUrl} alt="" fill sizes="(min-width: 640px) 112px, 96px" unoptimized className="object-cover" /> : <span aria-hidden="true" className="text-3xl text-primary">✿</span>}
          </span>
          <span className="w-full truncate text-sm font-semibold text-text-primary">{category.name}</span>
        </Link>
      ))}
    </div>
  );
}

const plantNeeds = [
  { label: "Low light", detail: "Plants for cozy corners", icon: Sun, search: "low light" },
  { label: "Pet friendly", detail: "Greener homes for all", icon: HeartHandshake, search: "pet friendly" },
  { label: "Air purifying", detail: "A fresher-feeling space", icon: Wind, search: "air purifying" },
  { label: "Gifting", detail: "A thoughtful gift that grows", icon: Gift, search: "gift plants" },
];

export function ShopByNeed() {
  return (
    <section aria-labelledby="shop-by-need-title">
      <div className="mb-5">
        <h2 id="shop-by-need-title" className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">Shop by need</h2>
        <p className="mt-1 text-sm text-text-secondary">Find a plant that fits your space and lifestyle.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {plantNeeds.map(({ label, detail, icon: Icon, search }) => (
          <Link key={label} href={`/shop?search=${encodeURIComponent(search)}`} className="group rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-primary/50 hover:bg-primary-light/40 sm:p-5">
            <Icon className="size-6 text-primary-dark transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
            <h3 className="mt-4 text-sm font-semibold text-text-primary sm:text-base">{label}</h3>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary sm:text-sm">{detail}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function DeliveryTrustStrip() {
  return (
    <section aria-label="Delivery promise" className="grid gap-4 rounded-2xl bg-primary-light px-5 py-5 sm:grid-cols-3 sm:gap-6 sm:px-7">
      <div className="flex items-center gap-3"><PackageCheck className="size-6 shrink-0 text-primary-dark" aria-hidden="true" /><div><h3 className="text-sm font-semibold text-text-primary">Packed with care</h3><p className="mt-0.5 text-xs text-text-secondary">Prepared to travel safely to your home.</p></div></div>
      <div className="flex items-center gap-3"><ShieldCheck className="size-6 shrink-0 text-primary-dark" aria-hidden="true" /><div><h3 className="text-sm font-semibold text-text-primary">Arrived damaged?</h3><p className="mt-0.5 text-xs text-text-secondary">Contact us and we’ll help arrange a replacement.</p></div></div>
      <div className="flex items-center gap-3"><HeartHandshake className="size-6 shrink-0 text-primary-dark" aria-hidden="true" /><div><h3 className="text-sm font-semibold text-text-primary">Here to help</h3><p className="mt-0.5 text-xs text-text-secondary">Our support team is ready to help with plant care.</p></div></div>
    </section>
  );
}

export function ProductGrid({ products }: { products: HomeProduct[] }) {
  if (!products.length) return <p className="rounded-2xl bg-surface px-5 py-8 text-center text-sm text-text-secondary">Plants will appear here when the store is online.</p>;
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{products.slice(0, 4).map((product) => <ProductCard15 key={product.id} product={product} />)}</div>;
}

export function HomeCallToAction() {
  return (
    <section className="flex flex-col gap-6 rounded-3xl bg-primary-dark px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-9 sm:py-10">
      <div className="max-w-2xl">
        <h2 className="text-xl font-bold sm:text-2xl">Find your next favorite plant.</h2>
        <p className="mt-2 text-sm text-white/85 sm:text-base">Find plants and essentials that feel right at home.</p>
      </div>
      <Link href="/shop" className="inline-flex w-fit rounded-full bg-white px-6 py-3 text-sm font-bold text-primary-dark transition hover:bg-primary-light">Shop plants</Link>
    </section>
  );
}

export function HomeFooter() {
  const groups: FooterGroup[] = [
    { title: "Shop", links: [{ label: "All plants", href: "/shop" }, { label: "Popular plants", href: "/#popular" }, { label: "New arrivals", href: "/#new-arrivals" }] },
    { title: "Explore", links: [{ label: "Categories", href: "/#categories" }, { label: "Shop essentials", href: "/shop" }] },
    { title: "Help", links: [{ label: "Contact", href: "mailto:support@plantisia.com" }, { label: "Privacy Policy", href: "/privacy-policy" }, { label: "Terms & Conditions", href: "/terms-and-condition" }, { label: "Refund & Cancellation", href: "/refund-and-cancellation" }, { label: "Shipping & Delivery", href: "/shipping-and-delivery-policy" }, { label: "Back to top", href: "#top" }] },
  ];
  return <div data-loader-in className="mt-16"><FooterWordmark brand="Plantisia" tagline="Thoughtful plants. Happier spaces." groups={groups} timeZone="Asia/Kolkata" city="India" /></div>;
}
