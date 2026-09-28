"use client";

import Link from "next/link";
import { Star } from "lucide-react";

export type ProductType = {
  _id: string;
  title: string;
  imageCover: string;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  sold?: number;
  createdAt?: string;
  description?: string;

  category?: {
    _id: string;
    name: string;
    slug?: string;
  };

  subcategory?: {
    _id: string;
    name: string;
    slug?: string;
    category: string;
  }[];

  brand?: {
    _id: string;
    name: string;
    slug?: string;
  };
};

function Stars({ rating = 0 }: { rating?: number }) {
  const roundedRating = Math.round(rating || 0);

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={`h-3 w-3 sm:h-4 sm:w-4 ${
              index < roundedRating
                ? "fill-yellow-400 text-yellow-400"
                : "text-neutral-300"
            }`}
          />
        ))}
      </div>

      <span className="text-xs text-neutral-500 sm:text-sm">
        {(rating || 0).toFixed(1)}/5
      </span>
    </div>
  );
}

export default function Product({ product }: { product: ProductType }) {
  const hasDiscount =
    product.priceAfterDiscount !== undefined &&
    product.priceAfterDiscount < product.price;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.price - product.priceAfterDiscount!) / product.price) * 100,
      )
    : 0;

  return (
    <Link href={`/product/${product._id}`} className="group block">
      
      <div className="aspect-square w-full overflow-hidden rounded-2xl bg-neutral-100">
        <img
          src={product.imageCover}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      
      <h3 className="mt-3 line-clamp-2 text-sm font-bold text-black sm:mt-4 sm:text-base">
        {product.title}
      </h3>

      
      <div className="mt-1">
        <Stars rating={product.ratingsAverage} />
      </div>

      
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {hasDiscount ? (
          <>
            <span className="text-lg font-bold text-black sm:text-xl">
              ${product.priceAfterDiscount}
            </span>

            <span className="text-lg font-bold text-neutral-300 line-through sm:text-xl">
              ${product.price}
            </span>

            <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-500 sm:px-3 sm:text-sm">
              -{discountPercentage}%
            </span>
          </>
        ) : (
          <span className="text-lg font-bold text-black sm:text-xl">
            ${product.price}
          </span>
        )}
      </div>
    </Link>
  );
}
