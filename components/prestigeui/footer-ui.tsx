"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import { Facebook01Icon, InstagramIcon, Linkedin01Icon, NewTwitterIcon, YoutubeIcon } from "@hugeicons/core-free-icons";

/** Strong ease-out: responds at once, lands softly. */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** One accent for meaning only. Retint by overriding --footer-accent. */
export const accentVars = "[--footer-accent:var(--primary)] dark:[--footer-accent:var(--primary-light)]";

/** The focus ring every control in the family shares. */
export const ring =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--footer-accent)_45%,transparent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background";

// Placeholder links ("#") stay put instead of jumping or changing the URL.
// Real hrefs passed in by you navigate as usual.
export const preventPlaceholder = (event: React.MouseEvent<HTMLAnchorElement>) => {
  if (event.currentTarget.getAttribute("href") === "#") event.preventDefault();
};

export type FooterLink = { label: string; href: string; badge?: string; external?: boolean };
export type FooterGroup = { title: string; links: FooterLink[] };

export const defaultGroups: FooterGroup[] = [
  {
    title: "Product",
    links: [
      { label: "Components", href: "#" },
      { label: "Blocks", href: "#" },
      { label: "Templates", href: "#", badge: "New" },
      { label: "Pricing", href: "#" },
      { label: "Changelog", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#" },
      { label: "Installation", href: "#" },
      { label: "Design guide", href: "#" },
      { label: "Showcase", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "License", href: "#" },
    ],
  },
];

function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M5 11 11 5M6 5h5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A footer link: quiet by default, full ink on hover, optional badge. */
export function FooterAnchor({ link, className }: { link: FooterLink; className?: string }) {
  return (
    <a
      href={link.href}
      onClick={preventPlaceholder}
      {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-sm text-[14px] text-foreground/60 transition-colors duration-150 hover:text-foreground",
        ring,
        className,
      )}
    >
      {link.label}
      {link.external ? (
        <ArrowUpRight className="size-3 opacity-50 transition-[opacity,transform] duration-200 group-hover:translate-x-px group-hover:-translate-y-px group-hover:opacity-100" />
      ) : null}
      {link.badge ? (
        <span className="rounded-full bg-[color-mix(in_oklab,var(--footer-accent)_12%,transparent)] px-1.5 text-[10.5px] leading-[18px] font-medium text-[var(--footer-accent)]">
          {link.badge}
        </span>
      ) : null}
    </a>
  );
}

const socialIcons = { Instagram: InstagramIcon, Facebook: Facebook01Icon, X: NewTwitterIcon, LinkedIn: Linkedin01Icon, YouTube: YoutubeIcon } as const;

export type SocialName = keyof typeof socialIcons;

/** Icon-only social links with real labels and a generous hit area. */
export function SocialLinks({
  names = ["Instagram", "Facebook", "X", "LinkedIn", "YouTube"],
  className,
}: {
  names?: SocialName[];
  className?: string;
}) {
  return (
    <ul className={cn("-mx-1.5 flex items-center", className)}>
      {names.map((name) => (
        <li key={name}>
          <a
            href="#"
            onClick={preventPlaceholder}
            aria-label={name}
            className={cn(
              "grid size-8 place-items-center rounded-full text-foreground/50 transition-colors duration-150 hover:bg-foreground/[0.05] hover:text-foreground",
              ring,
            )}
          >
            <HugeiconsIcon icon={socialIcons[name]} size={17} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The element that actually scrolls this node: a pane, or the window. */
export function scrollParent(node: HTMLElement | null): HTMLElement | Window {
  let el = node?.parentElement ?? null;
  while (el && el !== document.body) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(el).overflowY)) return el;
    el = el.parentElement;
  }
  return window;
}

/** Smoothly returns whatever scrolls this footer to the top. */
export function scrollToTop(node: HTMLElement | null) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollParent(node).scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}
