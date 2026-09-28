"use client";

import { useState } from "react";
import { Star, CheckCircle2, ArrowLeft, ArrowRight } from "lucide-react";

const VISIBLE = 3;

export type HomeReview = {
  _id: string;
  rating: number;
  review: string;
  user?: {
    name?: string;
  };
};

export default function Testimonials({
  reviews,
  error,
}: {
  reviews: HomeReview[];
  error?: string;
}) {
  const [start, setStart] = useState(0);

  const canGoBack = start > 0;
  const canGoForward = start + VISIBLE < reviews.length;

  function goBack() {
    if (canGoBack) setStart((prev) => prev - 1);
  }

  function goForward() {
    if (canGoForward) setStart((prev) => prev + 1);
  }

  const visibleReviews = reviews.slice(start, start + VISIBLE);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h2 className="font-integral text-3xl font-bold tracking-tight sm:text-4xl">
          CUSTOMER REVIEWS
        </h2>

        {reviews.length > VISIBLE && (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={goBack}
              disabled={!canGoBack}
              aria-label="Previous reviews"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goForward}
              disabled={!canGoForward}
              aria-label="Next reviews"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {error ? (
        <p role="alert" className="mt-6 text-sm text-red-600">
          {error}
        </p>
      ) : reviews.length === 0 ? (
        <p className="mt-6 text-sm text-neutral-500">
          No customer reviews are available yet.
        </p>
      ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {visibleReviews.map((review) => (
              <div
                key={review._id}
                className="rounded-2xl border border-neutral-200 p-6"
              >
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className={`h-4 w-4 ${
                        index < review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-neutral-300"
                      }`}
                    />
                  ))}
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <span className="font-semibold">
                    {review.user?.name || "Shop customer"}
                  </span>
                  <CheckCircle2 className="h-4 w-4 fill-emerald-500 text-white" />
                </div>

                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  &ldquo;{review.review}&rdquo;
                </p>
              </div>
            ))}
          </div>
      )}
    </section>
  );
}
