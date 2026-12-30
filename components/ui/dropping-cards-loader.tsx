"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import styles from "./dropping-cards-loader.module.css";
import { cubicBezier } from "./cubic-bezier";

gsap.registerPlugin(useGSAP);

type LoaderImage = { src: string; alt: string };

type DroppingCardsLoaderProps = {
  images: LoaderImage[];
  label?: string;
  onComplete?: () => void;
};

const STACK_OFFSET = 10;
const STACK_SCALE_STEP = 0.045;
const DROP_START = 1.55;
const DROP_GAP = 0.2;
const CARD_DROP_DURATION = 0.8;
const SCREEN_DROP_DURATION = 1.15;
const REVEAL_DURATION = 1.38;
const HERO_OFFSET = -27;
const HERO_SCALE = 1.1;
const OSMO_EASE = cubicBezier(0.625, 0.05, 0, 1);
const SPRING_OUT = (progress: number) => 1 - Math.exp(-8 * progress) * Math.cos(12 * progress);

export function DroppingCardsLoader({ images, label = "Plantisia", onComplete }: DroppingCardsLoaderProps) {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(() => {
    const loader = root.current;
    if (!loader) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || images.length === 0) {
      setDone(true);
      onComplete?.();
      return;
    }

    const cards = gsap.utils.toArray<HTMLElement>("[data-loader-card]", loader);
    const labelElement = loader.querySelector<HTMLElement>("[data-loader-label]");
    const hero = document.querySelector<HTMLElement>("[data-loader-hero]");
    const page = hero
      ? null
      : document.querySelector<HTMLElement>("[data-loader-page]") ?? document.querySelector<HTMLElement>("main");
    const inElements = gsap.utils.toArray<HTMLElement>("[data-loader-in]");
    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    const finish = () => {
      html.style.overflow = previousOverflow;
      setDone(true);
      onComplete?.();
    };

    gsap.set(loader, { clipPath: "inset(0% 0% 0% 0%)" });
    gsap.set(cards, {
      autoAlpha: 0,
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      transformOrigin: "50% 0%",
    });
    if (hero) gsap.set(hero, { yPercent: HERO_OFFSET, scale: HERO_SCALE });
    if (page) gsap.set(page, { y: () => (HERO_OFFSET / 100) * window.innerHeight, scale: HERO_SCALE, transformOrigin: "50% 0%" });
    if (inElements.length) gsap.set(inElements, { autoAlpha: 0, y: 24 });

    const timeline = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });
    timeline.fromTo(
      cards[0],
      { autoAlpha: 0, y: -150, scale: 0.88 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.95, ease: SPRING_OUT },
      0.1,
    );

    cards.forEach((card, index) => {
      if (index === 0) return;
      const at = 0.28 + index * 0.055;
      timeline.set(card, { autoAlpha: 1 }, at).to(
        card,
        { y: -index * STACK_OFFSET, scale: 1 - index * STACK_SCALE_STEP, duration: 0.44, ease: "back.out(1.8)" },
        at,
      );
    });

    const revealStart = DROP_START + Math.max(0, cards.length - 1) * DROP_GAP;

    cards.forEach((card, index) => {
      const at = DROP_START + index * DROP_GAP;
      const direction = index % 2 === 0 ? 1 : -1;

      timeline.to(card, {
        y: () => window.innerHeight * 1.1,
        x: direction * gsap.utils.random(10, 40),
        rotation: direction * gsap.utils.random(6, 14),
        duration: CARD_DROP_DURATION,
        ease: "power2.in",
      }, at);

      cards.slice(index + 1).forEach((nextCard, stackIndex) => {
        timeline.to(nextCard, {
          y: -stackIndex * STACK_OFFSET,
          scale: 1 - stackIndex * STACK_SCALE_STEP,
          duration: 0.42,
          ease: "back.out(1.65)",
        }, at + 0.05);
      });
    });

    if (labelElement) timeline.to(labelElement, {
      y: () => window.innerHeight * 1.1,
      rotation: -5,
      autoAlpha: 0,
      duration: 0.55,
      ease: "power2.in",
    }, DROP_START);
    const reveal = { duration: REVEAL_DURATION, ease: OSMO_EASE };
    timeline.to(loader, { y: () => window.innerHeight, duration: SCREEN_DROP_DURATION, ease: OSMO_EASE }, revealStart);
    if (hero) timeline.to(hero, { yPercent: 0, scale: 1, ...reveal }, revealStart);
    if (page) timeline.to(page, { y: 0, scale: 1, clearProps: "transform", ...reveal }, revealStart);
    if (inElements.length) {
      timeline.to(inElements, {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.08,
        clearProps: "all",
      }, revealStart + 0.9);
    }

    return () => {
      timeline.kill();
      html.style.overflow = previousOverflow;
    };
  }, { scope: root, dependencies: [images.length, onComplete] });

  if (done || images.length === 0) return null;

  return (
    <div ref={root} className={styles.loader} role="status" aria-label="Loading Plantisia">
      <div className={styles.stack} aria-hidden="true">
        {images.map((image, index) => (
          <div key={`${image.src}-${index}`} data-loader-card className={styles.card} style={{ zIndex: images.length - index }}>
            <Image src={image.src} alt="" fill priority unoptimized sizes="(min-width: 1024px) 23vw, 40vw" className={styles.image} />
          </div>
        ))}
      </div>
      <p data-loader-label className={styles.label}>{label}</p>
    </div>
  );
}
