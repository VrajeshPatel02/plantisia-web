import { Suspense } from "react";
import { HomeBannerCarousel } from "@/components/home/home-banner";
import { Navigation } from "@/components/home/navigation";
import {
  CategoryRail,
  HomeFooter,
  ProductGrid,
  SectionHeading,
  ShopByNeed,
  DeliveryTrustStrip,
} from "@/components/home/home-sections";
import { getHomeData } from "@/lib/home-data";
import { DroppingCardsLoader } from "@/components/ui/dropping-cards-loader";
import { FAQ, type FaqItem } from "@/components/home/faq";
import { CTASection } from "@/components/home/cta-section";

const plantFaqs: FaqItem[] = [
  { question: "How do I choose the right plant for my home?", answer: "Start with the light available in your room and the space you have. Use the product details to check each plant’s care needs, mature size, and pot options before choosing." },
  { question: "How often should I water my plant?", answer: "Watering depends on the plant, pot, and season. Check the soil first and water when the top layer feels dry; avoid leaving roots in standing water." },
  { question: "Are the plants suitable for beginners?", answer: "Many are. Review each plant’s care level and instructions on its product page, or contact our support team for a recommendation." },
  { question: "How long does delivery take?", answer: "Delivery timing depends on your location. Contact our support team with your PIN code for an estimate before ordering." },
  { question: "What if my plant arrives damaged?", answer: "Please contact our support team with your order details and photos of the plant and packaging. We’ll help arrange a replacement." },
  { question: "How do pot sizes work?", answer: "Check the product details for the included pot size and dimensions. If a listing doesn’t show the measurements you need, contact support before ordering." },
  { question: "Can I order pots and soil along with plants?", answer: "Yes. Browse the shop for pots, soil, and other growing essentials to pair with your plants." },
];

function loaderBannerImage(mediaUrl: string, mediaType: string) {
  if (mediaType.toUpperCase() === "YOUTUBE") {
    try {
      const url = new URL(mediaUrl);
      const id = url.hostname.includes("youtu.be") ? url.pathname.split("/").filter(Boolean)[0] : url.searchParams.get("v");
      return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : mediaUrl;
    } catch {
      return mediaUrl;
    }
  }
  if (mediaType.toUpperCase() === "VIDEO") return mediaUrl.replace(/\.(mp4|mov|webm|m4v|avi)(\?.*)?$/i, ".jpg");
  return mediaUrl;
}

async function HomeContent() {
  const { banners, categories, popularProducts, topRatedProducts } = await getHomeData();
  const productImages = [...popularProducts, ...topRatedProducts]
    .filter((product, index, products) => product.primaryImageUrl && products.findIndex((item) => item.primaryImageUrl === product.primaryImageUrl) === index)
    .slice(0, 4)
    .map((product) => ({ src: product.primaryImageUrl!, alt: product.name }));
  const banner = banners[0];
  const loaderImages = banner?.mediaUrl
    ? [...productImages, { src: loaderBannerImage(banner.mediaUrl, banner.mediaType), alt: banner.title || banner.name || "Plantisia home" }]
    : productImages;

  return (
    <>
      <DroppingCardsLoader images={loaderImages} />
      <main className="flex-1">
        <HomeBannerCarousel banners={banners} />
        <div className="mx-auto flex max-w-[1536px] flex-col gap-10 px-5 py-8 sm:gap-12 lg:px-8 lg:py-10">
          {categories.length > 0 && (
            <section data-loader-in id="categories" aria-label="Explore categories">
              <SectionHeading title="Explore categories" href="/shop" action="Shop all" />
              <CategoryRail categories={categories} />
            </section>
          )}

          <div data-loader-in><ShopByNeed /></div>

          <section data-loader-in id="popular" aria-label="Popular plants">
            <SectionHeading title="Popular this week" href="/shop" />
            <ProductGrid products={popularProducts} />
          </section>

          <section data-loader-in id="new-arrivals" aria-label="New arrivals">
            <SectionHeading title="New arrivals" href="/shop?sort=avgRating%3ADESC" />
            <ProductGrid products={topRatedProducts} />
          </section>

          <div data-loader-in><DeliveryTrustStrip /></div>

          <div data-loader-in><FAQ items={plantFaqs} /></div>

          <div data-loader-in><CTASection /></div>
        </div>
      </main>
    </>
  );
}

function HomeLoading() {
  return (
    <main className="mx-auto min-h-[55vh] w-full max-w-[1536px] px-5 py-8 lg:px-8">
      <div className="aspect-[16/9] animate-pulse rounded-3xl bg-primary-light md:aspect-[8/3]" />
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <div key={index} className="aspect-[4/5] animate-pulse rounded-3xl bg-surface-variant" />)}
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <>
      <Navigation overlay />
      <div aria-hidden="true" className="h-[154px] md:h-[188px] xl:h-[108px]" />
      <Suspense fallback={<HomeLoading />}><HomeContent /></Suspense>
      <HomeFooter />
    </>
  );
}


