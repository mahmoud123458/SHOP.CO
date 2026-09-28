"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import Product, { type ProductType } from "@/app/_components/Product/Product";
import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";

const API_URL = "https://ecommerce.routemisr.com/api/v1";

type ProductsResponse = {
  data: ProductType[];
  metadata?: {
    numberOfPages?: number;
  };
};

export default function SearchResults() {
  const searchParams = useSearchParams();
  const keyword = searchParams.get("keyword")?.trim() ?? "";
  const [products, setProducts] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isCurrentSearch = true;

    async function searchProducts() {
      if (!keyword) {
        setProducts([]);
        setErrorMessage("");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrorMessage("");

        const firstPage = await axios.get<ProductsResponse>(
          `${API_URL}/products`,
        );
        const pageCount = Math.max(
          firstPage.data.metadata?.numberOfPages ?? 1,
          1,
        );
        const remainingPages = await Promise.all(
          Array.from({ length: pageCount - 1 }, (_, index) =>
            axios.get<ProductsResponse>(`${API_URL}/products`, {
              params: { page: index + 2 },
            }),
          ),
        );
        const allProducts = [
          ...firstPage.data.data,
          ...remainingPages.flatMap((page) => page.data.data),
        ];
        const normalizedKeyword = keyword.toLocaleLowerCase();
        const results = allProducts.filter((product) =>
          [
            product.title,
            product.description,
            product.category?.name,
            product.brand?.name,
          ]
            .filter(Boolean)
            .some((value) =>
              value?.toLocaleLowerCase().includes(normalizedKeyword),
            ),
        );

        if (isCurrentSearch) {
          setProducts(results);
        }
      } catch (error) {
        if (isCurrentSearch) {
          setProducts([]);
          setErrorMessage(
            axios.isAxiosError(error)
              ? error.response?.data?.message ||
                  "Couldn't search products. Please try again."
              : "Couldn't search products. Please try again.",
          );
        }
      } finally {
        if (isCurrentSearch) {
          setLoading(false);
        }
      }
    }

    void searchProducts();

    return () => {
      isCurrentSearch = false;
    };
  }, [keyword]);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <main className="container mx-auto flex-1 px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="mb-2 text-2xl font-bold sm:text-3xl">Search results</h1>
      {keyword && (
        <p className="mb-6 break-words text-neutral-500 sm:mb-8">
          Results for <span className="font-medium text-black">“{keyword}”</span>
        </p>
      )}

      {errorMessage ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {errorMessage}
        </p>
      ) : products.length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-6 sm:grid-cols-2 xl:grid-cols-5">
          {products.map((product) => (
            <Product key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-200 px-6 py-12 text-center">
          <p className="text-neutral-600">
            {keyword
              ? "No products found for this search."
              : "Enter a product name in the search bar to get started."}
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex rounded-full bg-black px-6 py-3 text-sm font-medium text-white"
          >
            Browse all products
          </Link>
        </div>
      )}
    </main>
  );
}
