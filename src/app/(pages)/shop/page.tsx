"use client";

import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";
import Product from "@/app/_components/Product/Product";
import useFetch from "@/Hooks/useFetch";

export default function Shop() {
  const {
    data: products,
    loading,
  } = useFetch("products");

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-2 md:gap-6 xl:grid-cols-5">
        {products?.map((product) => (
          <Product
            key={product._id}
            product={product}
          />
        ))}
      </div>
    </div>
  );
}