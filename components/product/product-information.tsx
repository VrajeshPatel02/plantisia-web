"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { X } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ProductAttribute, ProductReview } from "@/lib/product-data";

export function ProductDescription({ description }: { description: string | null }) {
  if (!description?.trim()) return null;
  return (
    <section className="border-t border-divider pt-7">
      <h2 className="text-lg font-bold text-text-primary">Description</h2>
      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-text-secondary">{description}</p>
    </section>
  );
}

export function ProductAttributes({ attributes }: { attributes: ProductAttribute[] }) {
  const visible = attributes.map((attribute) => ({
    name: attribute.attributeName?.trim(),
    value: attribute.attributeOptionValue?.trim() || attribute.valueText?.trim(),
  })).filter((attribute) => attribute.name && attribute.value);
  if (!visible.length) return null;
  return (
    <section className="border-t border-divider pt-7">
      <h2 className="text-lg font-bold text-text-primary">Details</h2>
      <dl className="mt-4 grid grid-cols-1 divide-y divide-divider rounded-2xl border border-border bg-surface px-4 sm:grid-cols-2 sm:divide-y-0">
        {visible.map((attribute, index) => (
          <div key={`${attribute.name}-${index}`} className="grid grid-cols-[1fr_1fr] gap-3 py-3 sm:border-b sm:border-divider sm:pr-4">
            <dt className="text-sm text-text-secondary">{attribute.name}</dt>
            <dd className="text-sm font-semibold text-text-primary">{attribute.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ProductReviews({ reviews, rating, reviewCount }: { reviews: ProductReview[]; rating: number | null; reviewCount: number }) {
  if (reviews.length === 0) {
    return (
      <section id="reviews" className="scroll-mt-28 pt-8 sm:pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">Customer reviews</h2>
          <span className="text-sm text-text-secondary">0 reviews</span>
        </div>
        <div className="mt-5 rounded-xl border border-border bg-surface px-5 py-6 sm:px-7">
          <p className="font-medium text-text-primary">No reviews yet</p>
          <p className="mt-1 text-sm leading-6 text-text-secondary">Be the first to share how this plant is doing in your space.</p>
        </div>
      </section>
    );
  }

  return <ProductReviewsContent reviews={reviews} rating={rating} reviewCount={reviewCount} />;
}

function ProductReviewsContent({ reviews, rating, reviewCount }: { reviews: ProductReview[]; rating: number | null; reviewCount: number }) {
  const average = rating ?? (reviews.length ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length : 0);
  const photos = reviews.flatMap((review) => {
    const urls = [
      review.reviewImageUrl,
      ...(review.media ?? [])
        .filter((item) => item.mediaType.toUpperCase() === "IMAGE")
        .map((item) => item.thumbnailUrl || item.mediaUrl),
    ].filter((url): url is string => Boolean(url));
    return [...new Set(urls)].map((url) => ({ review, url }));
  });
  const initialPhotoLimit = 10;
  const [activePhoto, setActivePhoto] = useState<number | null>(photos.length ? 0 : null);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [visibleReviewCount, setVisibleReviewCount] = useState(5);
  const activeReview = activePhoto === null ? null : photos[activePhoto]?.review;
  const selectedPhoto = activePhoto === null ? null : photos[activePhoto];
  const textOnlyReviews = reviews.filter((review) => !photos.some((photo) => photo.review.id === review.id));
  const ratingStars = (value: number) => "★".repeat(Math.max(0, Math.min(5, Math.round(value))));

  return (
    <section id="reviews" className="scroll-mt-28 pt-8 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">Worn by customers</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary sm:text-base">
            Photos from {reviewCount} {reviewCount === 1 ? "review" : "reviews"} of this product. Choose a photo to read the review.
          </p>
        </div>
        <button type="button" className="button-press rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text-primary shadow-sm transition-colors hover:bg-surface-variant">Write a review</button>
      </div>

      {photos.length > 0 && (
        <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {photos.slice(0, showAllPhotos ? photos.length : initialPhotoLimit).map(({ review, url }, index) => {
            const responsiveVisibility = showAllPhotos || index < 4
              ? ""
              : index < 6
                ? "hidden sm:block"
                : index < 10
                  ? "hidden lg:block"
                  : "hidden";
            return (
              <button
                key={`${review.id}-${url}`}
                type="button"
                aria-label={`Read ${review.userName || "customer"}'s review`}
                aria-pressed={activePhoto === index}
                onClick={() => {
                  setActivePhoto(index);
                }}
                className={`group relative aspect-square overflow-hidden rounded-md bg-surface-variant transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${responsiveVisibility} ${activePhoto === index ? "ring-2 ring-text-primary ring-offset-1" : "hover:brightness-95"}`}
              >
                <Image src={url} alt={`Customer photo from ${review.userName || "a reviewer"}`} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </button>
            );
          })}
        </div>
      )}
      {photos.length > 4 && (
        <button type="button" onClick={() => setShowAllPhotos((expanded) => !expanded)} className={`button-press mt-3 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-variant ${!showAllPhotos && photos.length <= 6 ? "sm:hidden" : ""} ${!showAllPhotos && photos.length <= 10 ? "lg:hidden" : ""}`}>
          {showAllPhotos ? "Show fewer photos" : "Show more photos"}
        </button>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {activeReview && (
          <motion.article
            key={`${activeReview.id}-${activePhoto}`}
            initial={{ opacity: 0, y: 12, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative mt-3 overflow-hidden rounded-md border border-border bg-surface"
          >
            <div className="grid md:grid-cols-[minmax(0,1fr)_210px]">
              <div className="p-5 sm:p-6">
                <button type="button" aria-label="Close selected review" onClick={() => setActivePhoto(null)} className="absolute right-3 top-3 z-10 rounded p-1 text-text-secondary transition-colors hover:bg-surface-variant hover:text-text-primary md:hidden">
                  <HugeiconsIcon icon={X} size={18} />
                </button>
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-full bg-primary-light text-sm font-semibold text-primary-dark" aria-hidden="true">{(activeReview.userName || "C").slice(0, 1).toUpperCase()}</div>
                  <div><p className="text-sm font-medium text-text-primary">{activeReview.userName || "Customer"}</p><p className="text-xs text-text-secondary">{activeReview.createdAt ? new Date(activeReview.createdAt).toLocaleDateString() : "Verified customer"}</p></div>
                </div>
                <p className="mt-4 text-sm tracking-wide text-rating" aria-label={`${activeReview.rating} out of 5 stars`}>{ratingStars(activeReview.rating)}</p>
                {activeReview.title && <h3 className="mt-3 text-lg font-semibold text-text-primary">{activeReview.title}</h3>}
                {activeReview.comment && <p className="mt-2 max-w-3xl whitespace-pre-line text-sm leading-6 text-text-secondary">{activeReview.comment}</p>}
                {activeReview.isVerifiedPurchase && <p className="mt-3 text-xs font-medium text-primary-dark">Verified purchase</p>}
              </div>
              <div className="relative hidden min-h-48 border-l border-border p-5 md:block">
                <button type="button" aria-label="Close selected review" onClick={() => setActivePhoto(null)} className="absolute right-3 top-3 z-10 rounded p-1 text-text-primary transition-colors hover:bg-surface-variant"><HugeiconsIcon icon={X} size={18} /></button>
                {selectedPhoto && <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-md bg-surface-variant"><Image src={selectedPhoto.url} alt={`Selected photo from ${activeReview.userName || "a reviewer"}`} fill sizes="210px" className="object-cover" /></div>}
                <p className="text-4xl font-semibold text-text-primary">{average.toFixed(1)}</p>
                <p className="text-xl tracking-wide text-rating" aria-hidden="true">{ratingStars(average)}</p>
                <p className="pt-1 text-xs text-text-secondary">Average from {reviewCount} reviews</p>
              </div>
            </div>
          </motion.article>
        )}
      </AnimatePresence>

      {reviews.length > 0 && (
        <div className="mt-8 space-y-0 divide-y divide-divider border-t border-divider">
          {textOnlyReviews.slice(0, visibleReviewCount).map((review) => (
            <article key={review.id} className="py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-medium text-text-primary">{review.userName || "Customer"}</p>
                <span className="text-sm tracking-wide text-rating" aria-label={`${review.rating} out of 5 stars`}>{ratingStars(review.rating)}</span>
              </div>
              {review.title && <h3 className="mt-2 text-base font-semibold text-text-primary">{review.title}</h3>}
              {review.comment && <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">{review.comment}</p>}
              {review.isVerifiedPurchase && <p className="mt-3 text-xs font-semibold text-primary-dark">Verified purchase</p>}
            </article>
          ))}
        </div>
      )}
      {textOnlyReviews.length > visibleReviewCount && (
        <button type="button" onClick={() => setVisibleReviewCount((count) => count + 5)} className="button-press mt-4 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-variant">
          Show more reviews ({textOnlyReviews.length - visibleReviewCount} remaining)
        </button>
      )}
      {!reviews.length && <p className="mt-5 text-sm text-text-secondary">No reviews yet.</p>}
    </section>
  );
}
