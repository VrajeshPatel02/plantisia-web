import Link from "next/link";
import type { Product, ProductAttribute, ProductImage, ProductReview, ProductVariant } from "@/lib/product-data";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductOverview } from "@/components/product/product-overview";
import { ProductAttributes, ProductDescription, ProductReviews } from "@/components/product/product-information";
import { ProductRecommendations } from "@/components/product/product-recommendations";
import { ProductFaq } from "@/components/product/product-faq";
import type { CatalogProduct } from "@/components/product/product-card";

type Props = {
  product: Product;
  variants: ProductVariant[];
  images: ProductImage[];
  attributes: ProductAttribute[];
  reviews: ProductReview[];
  recommendations: CatalogProduct[];
};

/** Plantisia adaptation of the supplied Product Detail 5 layout, bound to live product data. */
export function ProductDetail5({ product, variants, images, attributes, reviews, recommendations }: Props) {
  return (
    <main className="mx-auto min-h-[65vh] w-full max-w-[1280px] px-6 pb-24 pt-5 lg:px-10 lg:pt-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-text-secondary">
        <Link href="/" className="transition-colors hover:text-primary-dark">Home</Link>
        <span className="mx-2 text-text-muted">/</span>
        <Link href="/shop" className="transition-colors hover:text-primary-dark">Shop</Link>
        {product.categoryName && <><span className="mx-2 text-text-muted">/</span><span>{product.categoryName}</span></>}
        <span className="mx-2 text-text-muted">/</span><span className="text-text-primary">{product.name}</span>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery product={product} images={images} />
        </div>
        <div className="min-w-0 space-y-9">
          <ProductOverview product={product} variants={variants} />
          <ProductDescription description={product.description || product.shortDescription} />
          <ProductAttributes attributes={attributes} />
        </div>
      </div>

      <div className="mt-12">
        <ProductRecommendations products={recommendations} />
      </div>

      <div className="border-t border-divider pt-9">
        <ProductReviews reviews={reviews} rating={product.avgRating} reviewCount={product.reviewCount ?? 0} />
      </div>
      <div className="border-t border-divider">
        <ProductFaq
          title={"Questions\nwe get asked"}
          description={`Things to know about ${product.name}, plant care, and delivery.`}
          items={[
            { question: `How do I care for my ${product.name}?`, answer: product.shortDescription || "Place your plant in suitable light, water when the top layer of soil feels dry, and ensure the pot drains well. Follow the care guidance included with your order." },
            { question: "How will my plant be delivered?", answer: "We carefully pack each plant for transit and deliver it to your address. Unpack it as soon as it arrives and allow it a little time to adjust to its new space." },
            { question: "What should I do if my plant arrives damaged?", answer: "Contact our support team with your order details and clear photos of the plant and packaging so we can help." },
          ]}
        />
      </div>
    </main>
  );
}
