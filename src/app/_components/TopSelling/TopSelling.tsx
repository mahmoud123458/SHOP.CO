import ProductGrid from "@/app/_components/ProductGrid/ProductGrid";
import type { ProductType } from "@/app/_components/Product/Product";

export default function TopSelling({
  products,
  error,
}: {
  products: ProductType[];
  error?: string;
}) {
  return <ProductGrid title="TOP SELLING" products={products} error={error} />;
}
