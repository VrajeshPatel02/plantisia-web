import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { WishlistPageContent } from "@/components/wishlist/wishlist-page-content";

export default function WishlistPage() {
  return (
    <>
      <Navigation />
      <WishlistPageContent />
      <HomeFooter />
    </>
  );
}
