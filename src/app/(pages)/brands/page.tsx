"use client";

import React from "react";
import useFetch from "@/Hooks/useFetch";
import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";
import Link from "next/link";

export default function Page() {
  const { data: brands, loading } = useFetch("brands");

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <section className="container mx-auto px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="mb-6 text-2xl font-bold sm:mb-8 sm:text-3xl">Brands</h1>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {brands.map((brand) => (
          <Link
            key={brand._id}
            href={`/brand/${brand._id}`}
            className="group flex min-h-[150px] min-w-0 flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white p-3 transition-all hover:-translate-y-1 hover:shadow-lg sm:min-h-[180px] sm:p-6"
          >
            <div className="flex h-20 w-full items-center justify-center sm:h-24">
              <img
                src={brand.image}
                alt={brand.name}
                className="max-h-16 max-w-full object-contain transition-transform duration-300 group-hover:scale-105 sm:max-h-20 sm:max-w-[140px]"
              />
            </div>

            <h2 className="mt-3 break-words text-center text-base font-semibold sm:mt-5 sm:text-lg">
              {brand.name}
            </h2>
          </Link>
        ))}
      </div>
    </section>
  );
}