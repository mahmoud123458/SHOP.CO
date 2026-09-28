"use client";

import React from "react";
import useFetch from "@/Hooks/useFetch";
import Product from "@/app/_components/Product/Product";
import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";

export default function Page() {
  const { data: products, loading } = useFetch("products");

  if (loading) {
    return <LoadingScreen />;
  }

  const newArrivals = [...products]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 10);

  return (
    <section className="container mx-auto px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="mb-6 text-2xl font-bold sm:mb-8 sm:text-3xl">
        New Arrivals
      </h1>

      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        {newArrivals.map((product) => (
          <Product
            key={product._id}
            product={product}
          />
        ))}
      </div>
    </section>
  );
}