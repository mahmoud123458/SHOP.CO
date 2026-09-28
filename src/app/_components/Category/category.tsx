import Link from "next/link";

export type HomeCategory = {
  _id: string;
  name: string;
  image: string;
};

export default function Category({
  categories,
  error,
}: {
  categories: HomeCategory[];
  error?: string;
}) {
  const featuredCategories = [
    {
      label: "Women",
      category: categories.find((item) =>
        item.name.toLowerCase().includes("women"),
      ),
    },
    {
      label: "Men",
      category: categories.find((item) => {
        const name = item.name.toLowerCase();
        return name.includes("men") && !name.includes("women");
      }),
    },
    {
      label: "Electronic",
      category: categories.find((item) =>
        item.name.toLowerCase().includes("electronic"),
      ),
    },
  ].filter(
    (item): item is { label: string; category: HomeCategory } =>
      item.category !== undefined,
  );

  return (
    <section className="w-full bg-black text-white">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-8 px-4 sm:gap-16 sm:px-6 lg:gap-24 lg:px-8">
        {error ? (
          <p role="alert" className="text-center text-sm text-red-400">
            {error}
          </p>
        ) : featuredCategories.length === 0 ? (
          <p className="text-center text-sm text-white/70">
            No categories are available right now.
          </p>
        ) : (
          featuredCategories.map(({ label, category }) => (
            <Link
              key={category._id}
              href={`/category/${category._id}`}
              className="whitespace-nowrap font-integral text-sm font-semibold uppercase text-white transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-xl md:text-2xl"
            >
              {label.toUpperCase()}
            </Link>
          ))
        )}
      </div>
    </section>
  );
}