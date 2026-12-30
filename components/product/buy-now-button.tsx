"use client";

import { Button } from "@/components/ui/button";

type Props = {
  disabled?: boolean;
  onBuyNow?: () => void;
  className?: string;
};

export function BuyNowButton({ disabled = false, onBuyNow, className = "" }: Props) {
  return (
    <Button type="button" size="lg" disabled={disabled} onClick={onBuyNow} className={`h-12 w-full rounded-xl text-base font-semibold ${className}`}>
      Buy Now
    </Button>
  );
}
