import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { CartPageContent } from "@/components/cart/cart-page-content";

export default function CartPage() {
  return (
    <>
      <Navigation />
      <CartPageContent />
      <HomeFooter />
    </>
  );
}
