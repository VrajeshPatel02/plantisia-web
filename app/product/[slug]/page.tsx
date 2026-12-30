import { Suspense } from "react";
import { notFound } from "next/navigation";
import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { ProductDetail5 } from "@/components/product/product-detail5";
import { getProductBySlug, getProductDetails, getRecommendedProducts } from "@/lib/product-data";

function ProductLoading() {
  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-[1536px] px-5 py-8 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-surface-variant" />
        <div className="space-y-4 py-4"><div className="h-4 w-24 animate-pulse rounded bg-primary-light" /><div className="h-9 w-3/4 animate-pulse rounded bg-surface-variant" /><div className="h-6 w-1/3 animate-pulse rounded bg-surface-variant" /><div className="mt-8 h-32 animate-pulse rounded-3xl bg-surface-variant" /></div>
      </div>
    </main>
  );
}

async function ProductPageContent({ slug }: { slug: string }) {
  const result = await getProductBySlug(slug);
  if (result.status === 404) notFound();
  if (!result.data) {
    return <main className="mx-auto min-h-[65vh] max-w-3xl px-5 py-20 text-center"><h1 className="text-2xl font-bold text-text-primary">Product details are unavailable</h1><p className="mt-3 text-text-secondary">Please check your connection and try again.</p></main>;
  }

  const product = result.data;
  const [details, recommendations] = await Promise.all([getProductDetails(product), getRecommendedProducts(product)]);

  return <ProductDetail5 product={product} variants={details.variants} images={details.images} attributes={details.attributes} reviews={details.reviews} recommendations={recommendations} />;
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <>
      <Navigation />
      <Suspense fallback={<ProductLoading />}>
        {params.then(({ slug }) => <ProductPageContent slug={slug} />)}
      </Suspense>
      <HomeFooter />
    </>
  );
}

