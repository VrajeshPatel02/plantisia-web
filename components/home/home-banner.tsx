"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { HomeBanner } from "@/lib/home-data";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";

function bannerImage(banner: HomeBanner, mobile = false) {
  if (mobile && banner.mobileMediaUrl) return banner.mobileMediaUrl;
  if (banner.mediaType?.toUpperCase() === "YOUTUBE") {
    let id: string | null = null;
    try {
      const url = new URL(banner.mediaUrl);
      id = url.hostname.includes("youtu.be")
        ? url.pathname.split("/").filter(Boolean)[0]
        : url.searchParams.get("v");
    } catch {
      return banner.mediaUrl;
    }
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : banner.mediaUrl;
  }
  if (banner.mediaType?.toUpperCase() === "VIDEO") {
    return banner.mediaUrl.replace(/\.(mp4|mov|webm|m4v|avi)(\?.*)?$/i, ".jpg");
  }
  return banner.mediaUrl;
}

function bannerHref(banner: HomeBanner) {
  if (!banner.actionTarget) return null;
  switch (banner.actionType?.toUpperCase()) {
    case "CATEGORY": return `/category/${encodeURIComponent(banner.actionTarget)}`;
    case "PRODUCT": return `/product/${encodeURIComponent(banner.actionTarget)}`;
    case "URL": return banner.actionTarget;
    default: return null;
  }
}

export function HomeBannerCarousel({ banners }: { banners: HomeBanner[] }) {
  const [active, setActive] = useState(0);
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);
  const onApi = useCallback((carouselApi: CarouselApi) => setApi(carouselApi), []);
  useEffect(() => {
    if (!api) return;
    const sync = () => setActive(api.selectedScrollSnap());
    sync();
    api.on("select", sync);
    return () => { api.off("select", sync); };
  }, [api]);
  useEffect(() => {
    if (!api || banners.length < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => api.scrollNext(), 6000);
    return () => window.clearInterval(timer);
  }, [api, banners.length, paused]);

  if (!banners.length) return null;
  return (
    <section aria-label="Featured promotions" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }} className="relative h-[55svh] min-h-[320px] max-h-[620px] w-full overflow-hidden bg-[#13251b]">
      <Carousel setApi={onApi} opts={{ loop: true, align: "start" }} className="h-full w-full">
        <CarouselContent className="ml-0 h-full">
          {banners.map((banner, index) => {
            const image = bannerImage(banner);
            const mobileImage = banner.mobileMediaUrl ? bannerImage(banner, true) : null;
            const href = bannerHref(banner);
            return <CarouselItem key={banner.id} className="relative h-full basis-full pl-0">
              <div data-loader-hero={index === 0 ? "" : undefined} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${banners.length}: ${banner.name || banner.title || "Featured promotion"}`} className="absolute inset-0 overflow-hidden bg-primary-light">
      <div className="absolute inset-0">
        <Image
          src={image}
          alt={banner.name || (banner.title ? `Promotion: ${banner.title}` : "Featured plants and gardening essentials")}
          fill
          preload={index === 0}
          sizes="(max-width: 768px) 100vw, 1280px"
          unoptimized
          className={`${mobileImage ? "hidden sm:block" : "block"} object-cover`}
        />
        {mobileImage && <Image src={mobileImage} alt="" fill sizes="100vw" unoptimized className="block object-contain sm:hidden" />}
      </div>
      {(banner.title || banner.subtitle || banner.ctaText) && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-black/25 via-black/10 to-black/45 p-6 text-center text-white sm:p-10 lg:p-14">
          <div className="max-w-3xl px-2">
            {banner.title && (index === active
              ? <h1 aria-live="polite" className="text-3xl font-extrabold leading-tight sm:text-6xl lg:text-8xl">{banner.title}</h1>
              : <h2 aria-hidden="true" className="text-3xl font-extrabold leading-tight sm:text-6xl lg:text-8xl">{banner.title}</h2>)}
            {banner.subtitle && <p data-loader-in className="mx-auto mt-3 max-w-2xl text-sm text-white/90 sm:mt-4 sm:text-xl">{banner.subtitle}</p>}
            {banner.ctaText && <span data-loader-in className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white sm:mt-6 sm:px-6 sm:py-3">{banner.ctaText}</span>}
          </div>
        </div>
      )}
      </div>
      {href && <Link href={href} target={banner.actionType?.toUpperCase() === "URL" ? "_blank" : undefined} rel={banner.actionType?.toUpperCase() === "URL" ? "noreferrer" : undefined} aria-label={banner.title || banner.name} className="absolute inset-0 z-[1]" />}
            </CarouselItem>;
          })}
        </CarouselContent>
        {banners.length > 1 && <>
          <button type="button" aria-label="Previous banner" onClick={() => api?.scrollPrev()} className="button-press absolute left-3 top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-primary text-white shadow-lg hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-white sm:left-6"><HugeiconsIcon icon={ArrowLeft01Icon} size={24} /></button>
          <button type="button" aria-label="Next banner" onClick={() => api?.scrollNext()} className="button-press absolute right-3 top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-primary text-white shadow-lg hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-white sm:right-6"><HugeiconsIcon icon={ArrowRight01Icon} size={24} /></button>
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:bottom-6" role="group" aria-label={`Banner ${active + 1} of ${banners.length}`}>
            {banners.map((item, index) => <button key={item.id} type="button" aria-label={`Show banner ${index + 1}`} aria-current={index === active ? "true" : undefined} onClick={() => api?.scrollTo(index)} className={`button-press h-3 rounded-full transition-[width,background-color] duration-300 ${index === active ? "w-6 bg-white" : "w-3 bg-white/60"}`} />)}
          </div>
        </>}
      </Carousel>
    </section>
  );
}
