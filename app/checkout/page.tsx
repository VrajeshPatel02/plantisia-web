import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { CheckoutPageContent } from "@/components/checkout/checkout-page-content";

export default function CheckoutPage() {
  return (
    <>
      <Navigation />
      <CheckoutPageContent />
      <HomeFooter />
    </>
  );
}
