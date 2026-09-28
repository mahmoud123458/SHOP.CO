import ProductGrid from "@/app/_components/ProductGrid/ProductGrid";
import type { ProductType } from "@/app/_components/Product/Product";

export default function NewArrivals({
  products,
  error,
}: {
  products: ProductType[];
  error?: string;
}) {
  return <ProductGrid title="NEW ARRIVALS" products={products} error={error} />;
}
