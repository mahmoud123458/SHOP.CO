import Link from "next/link";
import Product from "@/app/_components/Product/Product";
import type { ProductType } from "@/app/_components/Product/Product";

type ProductGridProps = {
  title: string;
  products: ProductType[];
  error?: string;
};

export default function ProductGrid({
  title,
  products,
  error,
}: ProductGridProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h2 className="text-center font-integral text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h2>

      {error ? (
        <p role="alert" className="mt-6 text-center text-sm text-red-600">
          {error}
        </p>
      ) : products.length === 0 ? (
        <p className="mt-6 text-center text-sm text-neutral-500">
          No products are available right now.
        </p>
      ) : (
        <>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <Product key={product._id} product={product} />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              href="/shop"
              className="flex min-h-12 w-full max-w-[220px] items-center justify-center rounded-full border border-neutral-300 px-8 text-sm font-medium transition hover:bg-neutral-100"
            >
              View All
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
