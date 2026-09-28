import Category from "./_components/Category/category";
import Hero from "./_components/Hero/Hero";
import NewArrivals from "./_components/NewArrivals/NewArrivals";
import TopSelling from "./_components/TopSelling/TopSelling";
import Testimonials from "./_components/Testimonials/Testimonials";
import type { ProductType } from "./_components/Product/Product";
import { connection } from "next/server";

const API_URL = "https://ecommerce.routemisr.com/api/v1";

type ApiListResponse<T> = {
  data: T[];
  metadata?: {
    results?: number;
  };
};

type HomeCategory = {
  _id: string;
  name: string;
  image: string;
};

type HomeReview = {
  _id: string;
  rating: number;
  review: string;
  createdAt: string;
  user?: {
    name?: string;
  };
};

function pickShowcaseProducts(products: ProductType[]) {
  const distinctProducts: ProductType[] = [];
  const usedTitles = new Set<string>();
  const usedCategories = new Set<string>();

  for (const product of products) {
    const title = product.title.trim().toLowerCase();
    const category = product.category?._id;

    if (
      !title ||
      usedTitles.has(title) ||
      (category && usedCategories.has(category))
    ) {
      continue;
    }

    distinctProducts.push(product);
    usedTitles.add(title);
    if (category) usedCategories.add(category);

    if (distinctProducts.length === 4) return distinctProducts;
  }

  for (const product of products) {
    const title = product.title.trim().toLowerCase();

    if (!title || usedTitles.has(title)) continue;

    distinctProducts.push(product);
    usedTitles.add(title);

    if (distinctProducts.length === 4) break;
  }

  return distinctProducts;
}

async function fetchList<T>(endpoint: string): Promise<ApiListResponse<T>> {
  const response = await fetch(`${API_URL}/${endpoint}`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`The store API returned ${response.status}.`);
  }

  const result: unknown = await response.json();

  if (
    typeof result !== "object" ||
    result === null ||
    !("data" in result) ||
    !Array.isArray(result.data)
  ) {
    throw new Error("The store API returned an unexpected response.");
  }

  return result as ApiListResponse<T>;
}

function errorMessage(result: PromiseSettledResult<unknown>) {
  if (result.status === "fulfilled") return "";

  console.error("Home page API request failed:", result.reason);
  return "Couldn't load this section. Please refresh the page to try again.";
}

export default async function Home() {
  await connection();

  const [categoriesResult, arrivalsResult, topSellingResult, reviewsResult] =
    await Promise.allSettled([
      fetchList<HomeCategory>("categories"),
      fetchList<ProductType>("products?sort=-createdAt&limit=20"),
      fetchList<ProductType>("products?sort=-sold&limit=20"),
      fetchList<HomeReview>("reviews?sort=-createdAt&limit=6"),
    ]);

  const categories =
    categoriesResult.status === "fulfilled" ? categoriesResult.value.data : [];
  const arrivals =
    arrivalsResult.status === "fulfilled"
      ? pickShowcaseProducts(arrivalsResult.value.data)
      : [];
  const topSelling =
    topSellingResult.status === "fulfilled"
      ? pickShowcaseProducts(topSellingResult.value.data)
      : [];
  const reviews =
    reviewsResult.status === "fulfilled" ? reviewsResult.value.data : [];

  return (
    <div>
      <Hero
        categoriesCount={
          categoriesResult.status === "fulfilled"
            ? categoriesResult.value.data.length
            : undefined
        }
        productsCount={
          arrivalsResult.status === "fulfilled"
            ? arrivalsResult.value.metadata?.results
            : undefined
        }
      />
      <Category
        categories={categories}
        error={errorMessage(categoriesResult)}
      />
      <NewArrivals products={arrivals} error={errorMessage(arrivalsResult)} />
      <TopSelling
        products={topSelling}
        error={errorMessage(topSellingResult)}
      />
      <Testimonials reviews={reviews} error={errorMessage(reviewsResult)} />
    </div>
  );
}
