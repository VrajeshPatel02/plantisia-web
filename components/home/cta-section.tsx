import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type CTASectionProps = {
  title?: string;
  description?: string;
  actionLabel?: string;
  href?: string;
  backgroundImage?: string;
};

export function CTASection({
  title = "Find your next favorite plant.",
  description = "Find the perfect plants and essentials for your space.",
  actionLabel = "Shop plants",
  href = "/shop",
  backgroundImage = "/plantisia-cta-bg.png",
}: CTASectionProps) {
  return (
    <section className="relative isolate flex min-h-[280px] items-center justify-center overflow-hidden rounded-3xl px-6 py-14 text-center sm:min-h-[340px] sm:px-10">
      <Image src={backgroundImage} alt="" fill sizes="(max-width: 768px) 100vw, 1200px" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-black/35" />
      <div className="relative z-10 max-w-2xl text-white">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
        <p className="mt-4 text-sm text-white/90 sm:text-base">{description}</p>
        <Button nativeButton={false} render={<Link href={href} />} className="mt-7 rounded-lg bg-primary-dark px-6 py-3 text-white hover:bg-primary">
          {actionLabel}
        </Button>
      </div>
    </section>
  );
}
