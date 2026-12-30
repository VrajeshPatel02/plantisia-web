"use client";

import { useId, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";

export type FaqItem = { question: string; answer: string };

type FAQProps = {
  items: FaqItem[];
  title?: string;
  description?: string;
  contactHref?: string;
};

export function FAQ({
  items,
  title = "Frequently asked questions",
  description = "Find answers to common questions about our plants and products.",
  contactHref = "mailto:support@plantisia.com",
}: FAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const id = useId();
  return (
    <section aria-labelledby="faq-title" className="py-8 sm:py-12">
      <header className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
        <h2 id="faq-title" className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">{description} <Link href={contactHref} className="font-medium text-primary-dark underline-offset-4 hover:underline">Contact our support team.</Link></p>
      </header>
      <div className="mx-auto max-w-4xl divide-y divide-border">
        {items.map((item, index) => {
          const isOpen = openIndex === index;
          const answerId = `${id}-answer-${index}`;
          return (
          <div key={item.question} className="border-t border-border first:border-t-0">
            <button type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => setOpenIndex(isOpen ? null : index)} className="button-press flex w-full cursor-pointer items-center justify-between gap-5 py-5 text-left text-base font-medium text-text-primary sm:py-6">
              <span>{item.question}</span>
              <HugeiconsIcon icon={ArrowDown01Icon} size={20} className={`shrink-0 text-text-secondary transition-transform duration-300 motion-reduce:transition-none ${isOpen ? "rotate-180" : "rotate-0"}`} />
            </button>
            <div id={answerId} aria-hidden={!isOpen} className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="min-h-0 overflow-hidden">
                <p className="max-w-3xl pb-5 pr-8 text-sm leading-relaxed text-text-secondary sm:pb-6 sm:text-base">{item.answer}</p>
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </section>
  );
}

