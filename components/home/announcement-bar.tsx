"use client";

import { Truck, Tag } from "lucide-react";

const promos = [
  { text: "FREE DELIVERY ON ORDERS ABOVE ₹399", Icon: Truck },
  { text: "10% OFF ON ORDERS ABOVE ₹1199", Icon: Tag },
];

export function AnnouncementBar() {
  return (
    <div className="group relative h-9 overflow-hidden bg-surface text-[#1F3A2E]" aria-label="Free delivery on orders above ₹399. Get 10% off on orders above ₹1199.">
      <div className="announcement-marquee flex h-full w-max items-center" aria-hidden="true">
        {Array.from({ length: 4 }, (_, repeat) => (
          <div key={repeat} className="flex h-full shrink-0 items-center">
            {promos.map(({ text, Icon }) => <span key={text} className="flex items-center gap-2 px-5 text-xs font-bold tracking-wide sm:px-8"><Icon className="size-3.5 shrink-0" strokeWidth={2} />{text}<span className="ml-4 text-primary" aria-hidden="true">✦</span></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}
