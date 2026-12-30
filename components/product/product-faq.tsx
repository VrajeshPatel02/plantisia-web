"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { FaqItem } from "@/components/home/faq";

type ProductFaqProps = {
  items: FaqItem[];
  title?: string;
  description?: string;
  contactHref?: string;
};

export function ProductFaq({
  items,
  title = "Questions\nwe get asked",
  description = "Answers to common questions about this product, care, and delivery.",
  contactHref = "mailto:support@plantisia.com",
}: ProductFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const id = useId();

  return (
    <section aria-label="Frequently asked questions" className="grid gap-10 py-12 md:grid-cols-[minmax(240px,0.85fr)_minmax(0,1.5fr)] md:gap-16 lg:gap-24">
      <div className="md:sticky md:top-28 md:self-start">
        <h2 className="whitespace-pre-line text-2xl font-medium tracking-tight text-text-primary sm:text-3xl">{title}</h2>
        <p className="mt-5 max-w-md text-base leading-7 text-text-secondary sm:text-lg">{description}</p>
        <Link href={contactHref} className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-text-primary transition-colors hover:text-primary-dark">
          Still unsure? Contact us <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
        </Link>
      </div>

      <div className="border-t border-border">
        {items.map((item, index) => {
          const isOpen = openIndex === index;
          const answerId = `${id}-answer-${index}`;
          return (
            <div key={item.question} className="border-b border-border">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="button-press flex w-full items-center justify-between gap-5 py-6 text-left text-base font-medium text-text-primary transition-colors hover:text-primary-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:py-7 sm:text-lg"
                >
                  <span>{item.question}</span>
                  <HugeiconsIcon icon={ArrowDown01Icon} size={20} className={`shrink-0 text-text-secondary transition-transform duration-300 motion-reduce:transition-none ${isOpen ? "rotate-180" : "rotate-0"}`} />
                </button>
              </h3>
              <div id={answerId} aria-hidden={!isOpen} className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="min-h-0 overflow-hidden">
                  <p className="max-w-2xl pb-6 pr-12 font-sans text-sm leading-7 text-text-secondary sm:pb-7 sm:text-base">{item.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
