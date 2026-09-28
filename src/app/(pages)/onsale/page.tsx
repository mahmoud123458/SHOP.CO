"use client";

import React from "react";

import useFetch from "@/Hooks/useFetch";
import Product from "@/app/_components/Product/Product";
import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";

export default function Page() {
  const {
    data: products,
    loading,
  } = useFetch("products");

  if (loading) {
    return <LoadingScreen />;
  }

  const saleProducts = products?.filter(
    (product) =>
      product.priceAfterDiscount &&
      product.priceAfterDiscount < product.price
  );

  return (
    <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="mb-6 text-2xl font-bold sm:mb-8 sm:text-3xl">
        Sale
      </h1>

      {saleProducts?.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-6 md:grid-cols-2 xl:grid-cols-5">
          {saleProducts.map((product) => (
            <Product
              key={product._id}
              product={product}
            />
          ))}
        </div>
      ) : (
        <p className="text-center text-neutral-500">
          No products on sale.
        </p>
      )}
    </div>
  );
}