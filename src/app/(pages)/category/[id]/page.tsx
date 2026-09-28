"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  ChevronDown,
  ChevronRight,
  SlidersHorizontal,
  X,
  Mail,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

import useFetch from "@/Hooks/useFetch";
import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";
import Product, {
  ProductType,
} from "@/app/_components/Product/Product";



type Category = {
  _id: string;
  name: string;
};



const PRODUCTS_PER_PAGE = 9;
const MAX_PRICE = 99999;

const dressStyles = [
  "Casual",
  "Formal",
  "Party",
  "Gym",
];

const colors = [
  {
    name: "Green",
    className: "bg-green-600",
  },
  {
    name: "Red",
    className: "bg-red-600",
  },
  {
    name: "Yellow",
    className: "bg-yellow-400",
  },
  {
    name: "Orange",
    className: "bg-orange-500",
  },
  {
    name: "Sky",
    className: "bg-sky-400",
  },
  {
    name: "Blue",
    className: "bg-blue-700",
  },
  {
    name: "Violet",
    className: "bg-violet-700",
  },
  {
    name: "Pink",
    className: "bg-pink-500",
  },
  {
    name: "White",
    className:
      "bg-white border border-neutral-300",
  },
  {
    name: "Black",
    className: "bg-black",
  },
];

const sizes = [
  "XX-Small",
  "X-Small",
  "Small",
  "Medium",
  "Large",
  "X-Large",
  "XX-Large",
  "3X-Large",
  "4X-Large",
];



function FilterRow({
  label,
  active,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between py-2.5 transition ${
        active
          ? "font-medium text-black"
          : "text-neutral-500 hover:text-black"
      }`}
    >
      <span className="text-base">
        {label}
      </span>

      <ChevronRight className="h-4 w-4" />
    </button>
  );
}



function FilterPanel({
  selectedSubcategory,
  setSelectedSubcategory,

  selectedColor,
  setSelectedColor,

  selectedSize,
  setSelectedSize,

  selectedDressStyle,
  setSelectedDressStyle,

  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,

  availableSubcategories,

  onApply,
  onClear,
}: {
  selectedSubcategory: string;
  setSelectedSubcategory: (
    value: string
  ) => void;

  selectedColor: string;
  setSelectedColor: (
    value: string
  ) => void;

  selectedSize: string;
  setSelectedSize: (
    value: string
  ) => void;

  selectedDressStyle: string;
  setSelectedDressStyle: (
    value: string
  ) => void;

  minPrice: number;
  maxPrice: number;
  setMinPrice: (
    value: number
  ) => void;
  setMaxPrice: (
    value: number
  ) => void;

  availableSubcategories: string[];

  onApply: () => void;
  onClear: () => void;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 p-5">

      

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">
          Filters
        </h2>

        <SlidersHorizontal className="h-5 w-5" />
      </div>

      

      {availableSubcategories.length > 0 && (
        <div className="mt-2 divide-y divide-neutral-200 border-b border-neutral-200">

          

          <button
            type="button"
            onClick={() =>
              setSelectedSubcategory("")
            }
            className={`flex w-full items-center justify-between py-2.5 ${
              selectedSubcategory === ""
                ? "font-medium text-black"
                : "text-neutral-500 hover:text-black"
            }`}
          >
            <span>All</span>

            {selectedSubcategory === "" && (
              <span className="text-xs">
                ✓
              </span>
            )}
          </button>

          {availableSubcategories.map(
            (subcategory) => (
              <FilterRow
                key={subcategory}
                label={subcategory}
                active={
                  selectedSubcategory ===
                  subcategory
                }
                onClick={() =>
                  setSelectedSubcategory(
                    subcategory
                  )
                }
              />
            )
          )}
        </div>
      )}

      

      <div className="border-b border-neutral-200 py-5">
        <h3 className="mb-4 font-bold">
          Price
        </h3>

        <div className="grid grid-cols-2 gap-3">

          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Min
            </label>

            <input
              type="number"
              min={0}
              max={MAX_PRICE}
              value={minPrice}
              onChange={(e) =>
                setMinPrice(
                  Number(e.target.value)
                )
              }
              className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-neutral-500">
              Max
            </label>

            <input
              type="number"
              min={0}
              max={MAX_PRICE}
              value={maxPrice}
              onChange={(e) =>
                setMaxPrice(
                  Number(e.target.value)
                )
              }
              className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-black"
            />
          </div>

        </div>
      </div>

      

      <div className="border-b border-neutral-200 py-5">
        <h3 className="mb-4 font-bold">
          Colors
        </h3>

        <div className="grid grid-cols-4 gap-1">
          {colors.map((color) => (
            <button
              type="button"
              key={color.name}
              title={color.name}
              onClick={() =>
                setSelectedColor(
                  selectedColor ===
                    color.name
                    ? ""
                    : color.name
                )
              }
              className={`flex h-11 w-11 items-center justify-center rounded-full ${
                selectedColor ===
                color.name
                  ? "ring-2 ring-black ring-offset-2"
                  : ""
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full ${color.className}`}
              >
                {selectedColor ===
                  color.name && (
                <span
                  className={`text-xs ${
                    color.name ===
                      "White" ||
                    color.name ===
                      "Yellow"
                      ? "text-black"
                      : "text-white"
                  }`}
                >
                  ✓
                </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>

      

      <div className="border-b border-neutral-200 py-5">
        <h3 className="mb-4 font-bold">
          Size
        </h3>

        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => (
            <button
              type="button"
              key={size}
              onClick={() =>
                setSelectedSize(
                  selectedSize === size
                    ? ""
                    : size
                )
              }
              className={`rounded-full px-4 py-2.5 text-sm ${
                selectedSize === size
                  ? "bg-black text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      

      <div className="py-5">
        <h3 className="mb-2 font-bold">
          Dress Style
        </h3>

        <div className="divide-y divide-neutral-200">
          {dressStyles.map((style) => (
            <FilterRow
              key={style}
              label={style}
              active={
                selectedDressStyle ===
                style
              }
              onClick={() =>
                setSelectedDressStyle(
                  selectedDressStyle ===
                    style
                    ? ""
                    : style
                )
              }
            />
          ))}
        </div>
      </div>

      

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onApply}
          className="w-full rounded-full bg-black py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
        >
          Apply Filter
        </button>

        <button
          type="button"
          onClick={onClear}
          className="w-full rounded-full border border-neutral-200 py-3 text-sm font-medium text-black transition hover:bg-neutral-100"
        >
          Clear Filters
        </button>
      </div>

    </div>
  );
}



export default function CategoryPage() {
  const params = useParams();

  const categoryId =
    params.id as string;

  

  const {
    data: products,
    loading: productsLoading,
  } = useFetch(
    `products?category=${categoryId}`
  );

  const {
    data: categories,
    loading: categoriesLoading,
  } = useFetch("categories");

  

  const [
    currentPage,
    setCurrentPage,
  ] = useState(1);

  const [
    mobileFiltersOpen,
    setMobileFiltersOpen,
  ] = useState(false);

  const [
    selectedSubcategory,
    setSelectedSubcategory,
  ] = useState("");

  const [
    selectedColor,
    setSelectedColor,
  ] = useState("");

  const [
    selectedSize,
    setSelectedSize,
  ] = useState("");

  const [
    selectedDressStyle,
    setSelectedDressStyle,
  ] = useState("");

  const [
    minPrice,
    setMinPrice,
  ] = useState(0);

  const [
    maxPrice,
    setMaxPrice,
  ] = useState(MAX_PRICE);

  const [
    appliedFilters,
    setAppliedFilters,
  ] = useState({
    subcategory: "",
    color: "",
    size: "",
    dressStyle: "",
    minPrice: 0,
    maxPrice: MAX_PRICE,
  });

  

  useEffect(() => {
    setCurrentPage(1);

    setSelectedSubcategory("");
    setSelectedColor("");
    setSelectedSize("");
    setSelectedDressStyle("");

    setMinPrice(0);
    setMaxPrice(MAX_PRICE);

    setAppliedFilters({
      subcategory: "",
      color: "",
      size: "",
      dressStyle: "",
      minPrice: 0,
      maxPrice: MAX_PRICE,
    });
  }, [categoryId]);

  

  const currentCategory =
    categories.find(
      (category: Category) =>
        category._id ===
        categoryId
    );

  

  const availableSubcategories =
    useMemo(() => {
      const names =
        products.flatMap(
          (
            product: ProductType
          ) =>
            product.subcategory?.map(
              (sub) =>
                sub.name
            ) || []
        );

      return [
        ...new Set(names),
      ];
    }, [products]);

  

  function handleApplyFilter() {
    setAppliedFilters({
      subcategory:
        selectedSubcategory,
      color: selectedColor,
      size: selectedSize,
      dressStyle:
        selectedDressStyle,
      minPrice,
      maxPrice,
    });

    setCurrentPage(1);
  }

  

  function handleClearFilters() {
    setSelectedSubcategory("");
    setSelectedColor("");
    setSelectedSize("");
    setSelectedDressStyle("");

    setMinPrice(0);
    setMaxPrice(MAX_PRICE);

    setAppliedFilters({
      subcategory: "",
      color: "",
      size: "",
      dressStyle: "",
      minPrice: 0,
      maxPrice: MAX_PRICE,
    });

    setCurrentPage(1);
  }

  

  const filteredProducts =
    useMemo(() => {
      return products.filter(
        (
          product: ProductType
        ) => {

          

          if (
            product.price <
            appliedFilters.minPrice
          ) {
            return false;
          }

          if (
            product.price >
            appliedFilters.maxPrice
          ) {
            return false;
          }

          

          if (
            appliedFilters.subcategory
          ) {
            const hasSubcategory =
              product.subcategory?.some(
                (sub) =>
                  sub.name ===
                  appliedFilters.subcategory
              );

            if (
              !hasSubcategory
            ) {
              return false;
            }
          }

          

          const description =
            product.description?.toLowerCase() ||
            "";

          

          if (
            appliedFilters.color
          ) {
            const color =
              appliedFilters.color.toLowerCase();

            if (
              !description.includes(
                color
              )
            ) {
              return false;
            }
          }

          

          if (
            appliedFilters.size
          ) {
            const size =
              appliedFilters.size.toLowerCase();

            if (
              !description.includes(
                size
              )
            ) {
              return false;
            }
          }

          

          if (
            appliedFilters.dressStyle
          ) {
            const style =
              appliedFilters.dressStyle.toLowerCase();

            if (
              !description.includes(
                style
              )
            ) {
              return false;
            }
          }

          return true;
        }
      );
    }, [
      products,
      appliedFilters,
    ]);

  

  const totalProducts =
    filteredProducts.length;

  const totalPages =
    Math.ceil(
      totalProducts /
        PRODUCTS_PER_PAGE
    );

  useEffect(() => {
    if (
      totalPages > 0 &&
      currentPage > totalPages
    ) {
      setCurrentPage(
        totalPages
      );
    }
  }, [
    currentPage,
    totalPages,
  ]);

  const startIndex =
    (currentPage - 1) *
    PRODUCTS_PER_PAGE;

  const endIndex =
    startIndex +
    PRODUCTS_PER_PAGE;

  const currentProducts =
    filteredProducts.slice(
      startIndex,
      endIndex
    );

  

  function getPaginationNumbers() {
    const pages: (
      | number
      | string
    )[] = [];

    if (totalPages <= 7) {
      for (
        let i = 1;
        i <= totalPages;
        i++
      ) {
        pages.push(i);
      }

      return pages;
    }

    pages.push(1);

    if (currentPage > 3) {
      pages.push("...");
    }

    const start = Math.max(
      2,
      currentPage - 1
    );

    const end = Math.min(
      totalPages - 1,
      currentPage + 1
    );

    for (
      let i = start;
      i <= end;
      i++
    ) {
      pages.push(i);
    }

    if (
      currentPage <
      totalPages - 2
    ) {
      pages.push("...");
    }

    pages.push(totalPages);

    return pages;
  }

  

  function goToPage(
    page: number
  ) {
    if (
      page < 1 ||
      page > totalPages
    ) {
      return;
    }

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function handlePrevious() {
    if (currentPage > 1) {
      goToPage(
        currentPage - 1
      );
    }
  }

  function handleNext() {
    if (
      currentPage <
      totalPages
    ) {
      goToPage(
        currentPage + 1
      );
    }
  }

  

  if (
    productsLoading ||
    categoriesLoading
  ) {
    return <LoadingScreen />;
  }

  

  return (
    <div className="min-h-screen bg-white">

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">

        

        <div className="flex flex-wrap items-center justify-between gap-3 py-4 sm:py-5">

          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm text-neutral-500">

            <Link
              href="/"
              className="hover:text-black"
            >
              Home
            </Link>

            <ChevronRight className="h-3.5 w-3.5" />

            <span className="max-w-full break-words text-black">
              {currentCategory?.name ||
                "Category"}
            </span>

          </div>

          

          <button
            type="button"
            onClick={() =>
              setMobileFiltersOpen(
                true
              )
            }
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-neutral-200 px-3 text-sm font-medium sm:px-4 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />

            Filters
          </button>

        </div>

        <div className="flex min-w-0 gap-4 pb-12 sm:gap-8 sm:pb-16">

          

          <aside className="hidden w-64 shrink-0 lg:block">

            <FilterPanel
              selectedSubcategory={
                selectedSubcategory
              }
              setSelectedSubcategory={
                setSelectedSubcategory
              }
              selectedColor={
                selectedColor
              }
              setSelectedColor={
                setSelectedColor
              }
              selectedSize={
                selectedSize
              }
              setSelectedSize={
                setSelectedSize
              }
              selectedDressStyle={
                selectedDressStyle
              }
              setSelectedDressStyle={
                setSelectedDressStyle
              }
              minPrice={minPrice}
              maxPrice={maxPrice}
              setMinPrice={
                setMinPrice
              }
              setMaxPrice={
                setMaxPrice
              }
              availableSubcategories={
                availableSubcategories
              }
              onApply={
                handleApplyFilter
              }
              onClear={
                handleClearFilters
              }
            />

          </aside>

          

          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">

              

              <div
                className="absolute inset-0 bg-black/40"
                onClick={() =>
                  setMobileFiltersOpen(
                    false
                  )
                }
              />

              

              <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm overflow-y-auto bg-white p-5">

                <button
                  type="button"
                  onClick={() =>
                    setMobileFiltersOpen(
                      false
                    )
                  }
                  className="mb-4 ml-auto flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100"
                  aria-label="Close filters"
                >
                  <X className="h-4 w-4" />
                </button>

                <FilterPanel
                  selectedSubcategory={
                    selectedSubcategory
                  }
                  setSelectedSubcategory={
                    setSelectedSubcategory
                  }
                  selectedColor={
                    selectedColor
                  }
                  setSelectedColor={
                    setSelectedColor
                  }
                  selectedSize={
                    selectedSize
                  }
                  setSelectedSize={
                    setSelectedSize
                  }
                  selectedDressStyle={
                    selectedDressStyle
                  }
                  setSelectedDressStyle={
                    setSelectedDressStyle
                  }
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                  setMinPrice={
                    setMinPrice
                  }
                  setMaxPrice={
                    setMaxPrice
                  }
                  availableSubcategories={
                    availableSubcategories
                  }
                  onApply={() => {
                    handleApplyFilter();

                    setMobileFiltersOpen(
                      false
                    );
                  }}
                  onClear={() => {
                    handleClearFilters();

                    setMobileFiltersOpen(
                      false
                    );
                  }}
                />

              </div>

            </div>
          )}

          

          <main className="min-w-0 flex-1">

            

            <div className="flex flex-wrap items-center justify-between gap-3">

              <h1 className="text-2xl font-bold sm:text-3xl">
                {currentCategory?.name ||
                  "Products"}
              </h1>

              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 sm:text-sm">

                <span>
                  Showing{" "}
                  {totalProducts ===
                  0
                    ? 0
                    : `${startIndex + 1}-${Math.min(
                        endIndex,
                        totalProducts
                      )}`}{" "}
                  of{" "}
                  {totalProducts}{" "}
                  Products
                </span>

                <span className="hidden sm:inline">
                  Sort by:
                </span>

                <button
                  type="button"
                  className="flex items-center gap-1 font-medium text-black"
                >
                  Most Popular

                  <ChevronDown className="h-4 w-4" />
                </button>

              </div>

            </div>

            

            {(appliedFilters.subcategory ||
              appliedFilters.color ||
              appliedFilters.size ||
              appliedFilters.dressStyle ||
              appliedFilters.minPrice >
                0 ||
              appliedFilters.maxPrice <
                MAX_PRICE) && (

              <div className="mt-4 flex flex-wrap items-center gap-2">

                {appliedFilters.subcategory && (
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm">
                    {
                      appliedFilters.subcategory
                    }
                  </span>
                )}

                {appliedFilters.color && (
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm">
                    {
                      appliedFilters.color
                    }
                  </span>
                )}

                {appliedFilters.size && (
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm">
                    {
                      appliedFilters.size
                    }
                  </span>
                )}

                {appliedFilters.dressStyle && (
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm">
                    {
                      appliedFilters.dressStyle
                    }
                  </span>
                )}

                <button
                  type="button"
                  onClick={
                    handleClearFilters
                  }
                  className="text-sm font-medium underline"
                >
                  Clear all
                </button>

              </div>
            )}

            

            {totalProducts === 0 && (
              <div className="mt-10 flex flex-col items-center justify-center py-20">

                <p className="text-lg text-neutral-500">
                  No products found.
                </p>

                <button
                  type="button"
                  onClick={
                    handleClearFilters
                  }
                  className="mt-4 rounded-full bg-black px-6 py-3 text-sm text-white"
                >
                  Clear Filters
                </button>

              </div>
            )}

            

            {currentProducts.length >
              0 && (

              <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-7 sm:mt-6 sm:gap-x-6 sm:gap-y-10 sm:grid-cols-2 xl:grid-cols-3">

                {currentProducts.map(
                  (
                    product: ProductType
                  ) => (
                    <Product
                      key={
                        product._id
                      }
                      product={
                        product
                      }
                    />
                  )
                )}

              </div>
            )}

            

            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-6">

                

                <button
                  type="button"
                  onClick={
                    handlePrevious
                  }
                  disabled={
                    currentPage ===
                    1
                  }
                  className="flex min-h-11 items-center gap-2 px-2 text-sm text-neutral-500 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />

                  Previous
                </button>

                

                <div className="flex items-center gap-1">

                  {getPaginationNumbers().map(
                    (
                      page,
                      index
                    ) =>
                      page ===
                      "..." ? (

                        <span
                          key={`dots-${index}`}
                          className="px-2 text-neutral-400"
                        >
                          ...
                        </span>

                      ) : (

                        <button
                          type="button"
                          key={page}
                          onClick={() =>
                            goToPage(
                              page as number
                            )
                          }
                          className={`h-11 w-11 rounded-lg text-sm ${
                            currentPage ===
                            page
                              ? "bg-black font-medium text-white"
                              : "text-neutral-500 hover:bg-neutral-100 hover:text-black"
                          }`}
                        >
                          {page}
                        </button>

                      )
                  )}

                </div>

                

                <button
                  type="button"
                  onClick={
                    handleNext
                  }
                  disabled={
                    currentPage ===
                    totalPages
                  }
                  className="flex min-h-11 items-center gap-2 px-2 text-sm text-neutral-500 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next

                  <ArrowRight className="h-4 w-4" />
                </button>

              </div>
            )}

          </main>

        </div>

        

        <div className="mb-16 flex flex-col items-center justify-between gap-6 rounded-3xl bg-black px-8 py-10 sm:flex-row sm:px-14">

          <h2 className="max-w-sm text-center text-2xl font-bold uppercase leading-tight text-white sm:text-left sm:text-3xl">
            Stay upto date about our latest offers
          </h2>

          <div className="flex w-full max-w-md flex-col gap-3 sm:w-auto">

            <div className="flex items-center gap-2 rounded-full bg-white px-4 py-3">

              <Mail className="h-4 w-4 text-neutral-400" />

              <input
                type="email"
                placeholder="Enter your email address"
                className="w-full bg-transparent text-sm outline-none placeholder:text-neutral-400"
              />

            </div>

            <button
              type="button"
              className="rounded-full bg-white py-3 text-sm font-medium hover:bg-neutral-100"
            >
              Subscribe to Newsletter
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}
