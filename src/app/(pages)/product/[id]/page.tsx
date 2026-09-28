"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";

import {
  Star,
  Check,
  Minus,
  Plus,
  SlidersHorizontal,
  ChevronDown,
  MoreHorizontal,
  ShoppingCart,
  Heart,
  Share2,
  ShieldCheck,
  RotateCcw,
  Truck,
} from "lucide-react";

import useFetch from "@/Hooks/useFetch";
import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";
import Product from "@/app/_components/Product/Product";
import useCart from "@/Hooks/useCart";

type ProductType = {
  _id: string;
  title: string;
  description?: string;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  ratingsAverage: number;
  ratingsQuantity: number;
  quantity: number;

  category?: {
    _id: string;
    name: string;
    slug: string;
    image?: string;
  };

  brand?: {
    _id: string;
    name: string;
    slug: string;
    image?: string;
  };

  subcategory?: {
    _id: string;
    name: string;
    slug: string;
    category: string;
  }[];
};

type ReviewType = {
  _id: string;
  rating: number;
  review: string;

  user?: {
    _id: string;
    name: string;
  };

  createdAt: string;
};

type UserType = {
  _id: string;
  name: string;
  email?: string;
};








type DecodedTokenType = {
  id?: string;
  name?: string;
  iat?: number;
  [key: string]: any;
};

export default function ProductDetails() {
  const params = useParams();
  const router = useRouter();

  const { addToCart } = useCart();

  const productId = params.id as string;

  
  
  

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("reviews");
  const [cartNotification, setCartNotification] =
    useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  
  
  

  const [showReviewModal, setShowReviewModal] =
    useState(false);

  const [reviewRating, setReviewRating] = useState(5);

  const [reviewText, setReviewText] = useState("");

  const [reviewLoading, setReviewLoading] =
    useState(false);

  const [reviewError, setReviewError] = useState("");

  const [reviewSuccess, setReviewSuccess] =
    useState("");

  
  
  

  const [editingReview, setEditingReview] =
    useState<ReviewType | null>(null);

  const [editRating, setEditRating] = useState(5);

  const [editText, setEditText] = useState("");

  const [editLoading, setEditLoading] =
    useState(false);

  const [editError, setEditError] = useState("");

  
  
  

  const [currentUser, setCurrentUser] =
    useState<UserType | null>(null);

  const [currentUserLoading, setCurrentUserLoading] =
    useState(true);

  
  
  

  const {
    data: productData,
    loading: productLoading,
  } = useFetch<ProductType | null>(`products/${productId}`, null);

  
  
  

  const {
    data: reviews,
    loading: reviewsLoading,
  } = useFetch(`products/${productId}/reviews`);

  
  
  

  const {
    data: allProducts,
    loading: productsLoading,
  } = useFetch("products");

  
  
  
  
  
  
  
  

  useEffect(() => {
    function getCurrentUser() {
      try {
        const token = Cookies.get("token");

        if (!token) {
          setCurrentUser(null);
          return;
        }

        const decoded =
          jwtDecode<DecodedTokenType>(token);

        console.log("DECODED TOKEN:", decoded);

        if (decoded?.id) {
          setCurrentUser({
            _id: decoded.id,
            name: decoded.name || "",
          });
        } else {
          setCurrentUser(null);
        }
      } catch (error) {
        console.error(
          "DECODE TOKEN ERROR:",
          error,
        );

        setCurrentUser(null);
      } finally {
        setCurrentUserLoading(false);
      }
    }

    getCurrentUser();
  }, []);

  
  
  

  if (productLoading) {
    return <LoadingScreen />;
  }

  const product = productData;

  if (!product) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <p className="text-neutral-500">
          Product not found.
        </p>
      </div>
    );
  }

  const loadedProduct = product;
  
  
  

  const images = [
    product.imageCover,
    ...(product.images || []).filter(
      (image) => image !== product.imageCover,
    ),
  ];

  
  
  

  const hasDiscount =
    product.priceAfterDiscount !== undefined &&
    product.priceAfterDiscount < product.price;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.price -
          product.priceAfterDiscount!) /
          product.price) *
          100,
      )
    : 0;

  
  
  

  const relatedProducts =
    allProducts
      ?.filter(
        (item: ProductType) =>
          item._id !== product._id &&
          item.category?._id ===
            product.category?._id,
      )
      .slice(0, 4) || [];

  
  
  

  const rating = product.ratingsAverage || 0;

  const roundedRating = Math.round(rating);

  
  
  

  async function handleAddToCart() {
    if (!Cookies.get("token")) {
      router.push("/login");
      return;
    }

    await addToCart(loadedProduct._id, quantity);

    setCartNotification(true);

    setTimeout(() => {
      setCartNotification(false);
    }, 3000);
  }

  
  
  

  function increaseQuantity() {
    if (quantity < loadedProduct.quantity) {
      setQuantity((prev) => prev + 1);
    }
  }

  function decreaseQuantity() {
    setQuantity((prev) =>
      Math.max(1, prev - 1),
    );
  }

  
  
  

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      },
    );
  }

  
  
  

  function isMyReview(
    review: ReviewType,
  ) {
    if (!currentUser?._id) {
      return false;
    }

    if (!review.user?._id) {
      return false;
    }

    return (
      String(review.user._id) ===
      String(currentUser._id)
    );
  }

  
  
  

  function openReviewModal() {
    setReviewRating(5);
    setReviewText("");
    setReviewError("");
    setReviewSuccess("");

    setShowReviewModal(true);
  }

  
  
  

  async function handleWriteReview(
    e: React.FormEvent,
  ) {
    e.preventDefault();

    if (!reviewText.trim()) {
      setReviewError(
        "Please write your review.",
      );
      return;
    }

    if (
      reviewRating < 1 ||
      reviewRating > 5
    ) {
      setReviewError(
        "Please select a rating.",
      );
      return;
    }

    try {
      setReviewLoading(true);
      setReviewError("");
      setReviewSuccess("");

      const token = Cookies.get("token");

      if (!token) {
        setReviewError(
          "Please login first to write a review.",
        );
        return;
      }

      await axios.post(
        `https://ecommerce.routemisr.com/api/v1/products/${productId}/reviews`,
        {
          rating: reviewRating,
          review: reviewText.trim(),
        },
        {
          headers: {
            token: token,
          },
        },
      );

      setReviewSuccess(
        "Review added successfully!",
      );

      setReviewText("");
      setReviewRating(5);

      setTimeout(() => {
        setShowReviewModal(false);
        setReviewSuccess("");

        window.location.reload();
      }, 1000);
    } catch (error: any) {
      console.error(
        "ADD REVIEW ERROR:",
        error?.response?.data || error,
      );

      setReviewError(
        error?.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setReviewLoading(false);
    }
  }

  
  
  

  function handleEditReview(
    review: ReviewType,
  ) {
    

    if (!isMyReview(review)) {
      return;
    }

    setEditingReview(review);

    setEditRating(review.rating);

    setEditText(review.review);

    setEditError("");
  }

  
  
  

  async function handleUpdateReview(
    e: React.FormEvent,
  ) {
    e.preventDefault();

    if (!editingReview) {
      return;
    }

    
    if (!isMyReview(editingReview)) {
      setEditError(
        "You can only edit your own review.",
      );

      return;
    }

    if (!editText.trim()) {
      setEditError(
        "Please write your review.",
      );
      return;
    }

    if (
      editRating < 1 ||
      editRating > 5
    ) {
      setEditError(
        "Please select a rating.",
      );
      return;
    }

    try {
      setEditLoading(true);
      setEditError("");

      const token = Cookies.get("token");

      if (!token) {
        setEditError(
          "Please login first to edit your review.",
        );

        return;
      }

      await axios.put(
        `https://ecommerce.routemisr.com/api/v1/reviews/${editingReview._id}`,
        {
          rating: editRating,
          review: editText.trim(),
        },
        {
          headers: {
            token: token,
          },
        },
      );

      setEditingReview(null);

      window.location.reload();
    } catch (error: any) {
      console.error(
        "UPDATE REVIEW ERROR:",
        error?.response?.data || error,
      );

      setEditError(
        error?.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setEditLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-black">

      

      {cartNotification && (
        <div className="fixed left-4 right-4 top-4 z-50 flex items-center justify-center gap-3 rounded-full bg-black px-4 py-3 text-white shadow-2xl sm:left-auto sm:right-5 sm:top-5 sm:px-6">
          <ShoppingCart className="h-5 w-5 text-emerald-400" />

          <span className="text-sm font-medium">
            Added to cart successfully!
          </span>
        </div>
      )}

      

      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">

        <nav className="flex flex-wrap items-center gap-2 text-sm text-neutral-500">

          <Link
            href="/"
            className="transition-colors hover:text-black"
          >
            Home
          </Link>

          <span>/</span>

          <Link
            href="/shop"
            className="transition-colors hover:text-black"
          >
            Shop
          </Link>

          {product.category && (
            <>
              <span>/</span>

              <span>
                {product.category.name}
              </span>
            </>
          )}

          <span>/</span>

          <span className="break-words font-medium text-black">
            {product.title}
          </span>

        </nav>

      </div>

      

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        <div className="grid min-w-0 grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12">

          

          <div className="flex min-w-0 flex-col-reverse gap-3 sm:flex-row sm:gap-4 lg:col-span-7">

            <div className="flex min-w-0 max-w-full gap-3 overflow-x-auto pb-1 sm:max-w-none sm:flex-col sm:overflow-visible sm:pb-0">

              {images.map(
                (image, index) => (
                  <button
                    key={image}
                    onClick={() =>
                      setSelectedImage(
                        index,
                      )
                    }
                    className={`h-20 w-16 flex-shrink-0 overflow-hidden rounded-2xl border-2 bg-neutral-100 transition-all sm:h-32 sm:w-24 ${
                      selectedImage === index
                        ? "border-black ring-2 ring-black/10"
                        : "border-transparent hover:opacity-80"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.title} ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ),
              )}

            </div>

            <div className="group relative flex aspect-square min-w-0 flex-1 items-center justify-center overflow-hidden rounded-3xl bg-neutral-100">

              <img
                src={
                  images[selectedImage]
                }
                alt={product.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              <div className="absolute right-4 top-4 flex gap-2">

                <button
                  onClick={() =>
                    setIsFavorite(
                      !isFavorite,
                    )
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 shadow-md backdrop-blur-md transition-colors hover:bg-white"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      isFavorite
                        ? "fill-red-500 text-red-500"
                        : "text-neutral-700"
                    }`}
                  />
                </button>

                <button
                  onClick={() => {
                    if (
                      navigator.share
                    ) {
                      navigator.share({
                        title:
                          product.title,
                        text:
                          product.description,
                        url: window.location.href,
                      });
                    }
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 shadow-md backdrop-blur-md transition-colors hover:bg-white"
                >
                  <Share2 className="h-5 w-5 text-neutral-700" />
                </button>

              </div>

            </div>

          </div>

          

          <div className="flex min-w-0 flex-col lg:col-span-5">

            <h1 className="break-words text-2xl font-extrabold tracking-tight sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-3 flex items-center gap-3">

              <div className="flex">

                {Array.from({
                  length: 5,
                }).map(
                  (_, index) => (
                    <Star
                      key={index}
                      className={`h-5 w-5 ${
                        index <
                        roundedRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-neutral-300"
                      }`}
                    />
                  ),
                )}

              </div>

              <span className="text-sm font-medium">
                {rating.toFixed(1)}
                <span className="text-neutral-400">
                  /5
                </span>
              </span>

              <span className="text-sm text-neutral-400">
                ({product.ratingsQuantity} Reviews)
              </span>

            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4">

              <span className="text-2xl font-bold sm:text-3xl">
                $
                {hasDiscount
                  ? product.priceAfterDiscount
                  : product.price}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-2xl font-bold text-neutral-400 line-through sm:text-3xl">
                    ${product.price}
                  </span>

                  <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-600">
                    -{discountPercentage}%
                  </span>
                </>
              )}

            </div>

            <p className="mt-4 border-b border-neutral-200 pb-6 text-sm leading-relaxed text-neutral-600 sm:text-base">
              {product.description ||
                "No description available for this product."}
            </p>

            {product.brand && (
              <div className="mt-6 border-b border-neutral-200 pb-6">

                <span className="text-sm font-medium text-neutral-500">
                  Brand
                </span>

                <div className="mt-3 flex items-center gap-3">

                  {product.brand.image && (
                    <img
                      src={
                        product.brand.image
                      }
                      alt={
                        product.brand.name
                      }
                      className="h-10 w-10 object-contain"
                    />
                  )}

                  <span className="font-semibold">
                    {product.brand.name}
                  </span>

                </div>

              </div>
            )}

            <div className="mt-6 border-b border-neutral-200 pb-6">

              <span className="text-sm font-medium text-neutral-500">
                Availability
              </span>

              <p
                className={`mt-2 text-sm font-semibold ${
                  product.quantity > 0
                    ? "text-green-600"
                    : "text-red-500"
                }`}
              >
                {product.quantity > 0
                  ? `${product.quantity} items available`
                  : "Out of stock"}
              </p>

            </div>

            <div className="mt-6 flex items-center gap-3 sm:gap-4">

              <div className="flex items-center rounded-full border border-neutral-300">

                <button
                  type="button"
                  onClick={
                    decreaseQuantity
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-neutral-100"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <span className="w-12 text-center font-semibold">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={
                    increaseQuantity
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-neutral-100"
                >
                  <Plus className="h-4 w-4" />
                </button>

              </div>

              <button
                onClick={
                  handleAddToCart
                }
                disabled={
                  product.quantity === 0
                }
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-black py-4 font-medium text-white shadow-xl transition-all hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-neutral-300"
              >
                <ShoppingCart className="h-5 w-5" />
                <span>Add to Cart</span>
              </button>

            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-neutral-200 pt-6">

              <div className="flex flex-col items-center rounded-xl bg-neutral-50 p-3 text-center">
                <Truck className="mb-1 h-6 w-6 text-neutral-700" />
                <span className="text-xs font-medium text-neutral-700">
                  Free Shipping
                </span>
              </div>

              <div className="flex flex-col items-center rounded-xl bg-neutral-50 p-3 text-center">
                <RotateCcw className="mb-1 h-6 w-6 text-neutral-700" />
                <span className="text-xs font-medium text-neutral-700">
                  Easy Returns
                </span>
              </div>

              <div className="flex flex-col items-center rounded-xl bg-neutral-50 p-3 text-center">
                <ShieldCheck className="mb-1 h-6 w-6 text-neutral-700" />
                <span className="text-xs font-medium text-neutral-700">
                  Authentic 100%
                </span>
              </div>

            </div>

          </div>

        </div>

      </main>

      

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="overflow-x-auto border-b border-neutral-200">

          <div className="flex min-w-max justify-between">

          <button
            onClick={() =>
              setActiveTab("details")
            }
            className={`min-h-12 shrink-0 whitespace-nowrap px-3 pb-3 text-sm font-medium sm:px-8 sm:pb-4 sm:text-base ${
              activeTab === "details"
                ? "border-b-2 border-black font-semibold text-black"
                : "text-neutral-400 hover:text-black"
            }`}
          >
            Product Details
          </button>

          <button
            onClick={() =>
              setActiveTab("reviews")
            }
            className={`min-h-12 shrink-0 whitespace-nowrap px-3 pb-3 text-sm font-medium sm:px-8 sm:pb-4 sm:text-base ${
              activeTab === "reviews"
                ? "border-b-2 border-black font-semibold text-black"
                : "text-neutral-400 hover:text-black"
            }`}
          >
            Rating & Reviews

            <span className="ml-1 text-xs text-neutral-400">
              ({product.ratingsQuantity})
            </span>

          </button>

          <button
            onClick={() =>
              setActiveTab("faqs")
            }
            className={`min-h-12 shrink-0 whitespace-nowrap px-3 pb-3 text-sm font-medium sm:px-8 sm:pb-4 sm:text-base ${
              activeTab === "faqs"
                ? "border-b-2 border-black font-semibold text-black"
                : "text-neutral-400 hover:text-black"
            }`}
          >
            FAQs
          </button>

          </div>
        </div>

        <div className="py-8">

          

          {activeTab === "reviews" && (
            <div>

              <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">

                <h3 className="text-2xl font-bold">

                  All Reviews

                  <span className="ml-2 text-lg font-normal text-neutral-400">
                    ({product.ratingsQuantity})
                  </span>

                </h3>

                <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3">

                  <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-100 hover:bg-neutral-200">
                    <SlidersHorizontal className="h-4 w-4" />
                  </button>

                  <div className="relative min-w-0 flex-1 sm:flex-none">

                    <select className="min-h-11 w-full max-w-full cursor-pointer appearance-none rounded-full bg-neutral-100 px-3 pr-8 text-sm font-medium outline-none sm:w-auto sm:px-5 sm:pr-10">

                      <option>
                        Latest
                      </option>

                      <option>
                        Highest Rating
                      </option>

                      <option>
                        Lowest Rating
                      </option>

                    </select>

                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />

                  </div>

                  <button
                    onClick={
                      openReviewModal
                    }
                    className="min-h-11 flex-1 whitespace-nowrap rounded-full bg-black px-3 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 sm:flex-none sm:px-6"
                  >
                    Write a Review
                  </button>

                </div>

              </div>

              {reviewsLoading ? (

                <div className="py-10">
                  <LoadingScreen />
                </div>

              ) : reviews?.length > 0 ? (

                <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">

                  {reviews.map(
                    (
                      review: ReviewType,
                    ) => (

                      <div
                        key={
                          review._id
                        }
                        className="min-w-0 break-words rounded-2xl border border-neutral-200 bg-white p-4 transition-shadow hover:shadow-lg sm:p-6"
                      >

                        <div className="flex items-start justify-between">

                          <div className="flex">

                            {Array.from({
                              length: 5,
                            }).map(
                              (
                                _,
                                index,
                              ) => (

                                <Star
                                  key={
                                    index
                                  }
                                  className={`h-4 w-4 ${
                                    index <
                                    review.rating
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-neutral-300"
                                  }`}
                                />

                              ),
                            )}

                          </div>

                          

                          {!currentUserLoading &&
                            isMyReview(
                              review,
                            ) && (

                              <button
                                onClick={() =>
                                  handleEditReview(
                                    review,
                                  )
                                }
                                className="flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-black"
                              >

                                <MoreHorizontal className="h-5 w-5" />

                                Edit

                              </button>

                            )}

                        </div>

                        <div className="mt-2 flex items-center gap-2">

                          <span className="text-lg font-bold">
                            {review.user
                              ?.name ||
                              "Anonymous"}
                          </span>

                          <span className="rounded-full bg-emerald-500 p-0.5 text-white">

                            <Check className="h-3 w-3 stroke-[3]" />

                          </span>

                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                          "{review.review}"
                        </p>

                        <span className="mt-6 block text-xs font-medium text-neutral-400">

                          Posted on{" "}

                          {formatDate(
                            review.createdAt,
                          )}

                        </span>

                      </div>

                    ),
                  )}

                </div>

              ) : (

                <div className="py-16 text-center text-neutral-500">
                  No reviews yet.
                </div>

              )}

            </div>
          )}

          

          {activeTab === "details" && (
            <div className="max-w-3xl space-y-4 text-neutral-600">

              <h3 className="text-xl font-bold text-black">
                Product Details
              </h3>

              <p className="whitespace-pre-line leading-relaxed">
                {product.description ||
                  "No product details available."}
              </p>

              <div className="space-y-2 pt-2">

                {product.brand && (
                  <p>
                    <strong className="text-black">
                      Brand:
                    </strong>{" "}
                    {product.brand.name}
                  </p>
                )}

                {product.category && (
                  <p>
                    <strong className="text-black">
                      Category:
                    </strong>{" "}
                    {product.category.name}
                  </p>
                )}

              </div>

            </div>
          )}

          

          {activeTab === "faqs" && (
            <div className="max-w-3xl space-y-6 text-neutral-600">

              <div className="space-y-2">

                <h4 className="text-lg font-bold text-black">
                  Is this product available?
                </h4>

                <p>
                  {product.quantity > 0
                    ? "Yes, this product is currently available."
                    : "This product is currently out of stock."}
                </p>

              </div>

              <div className="space-y-2">

                <h4 className="text-lg font-bold text-black">
                  What is the rating?
                </h4>

                <p>
                  This product has a rating of{" "}
                  {rating.toFixed(1)}
                  /5 based on{" "}
                  {product.ratingsQuantity} reviews.
                </p>

              </div>

              <div className="space-y-2">

                <h4 className="text-lg font-bold text-black">
                  What brand is this product?
                </h4>

                <p>
                  {product.brand?.name ||
                    "Brand information is not available."}
                </p>

              </div>

            </div>
          )}

        </div>

      </section>

      

      {!productsLoading &&
        relatedProducts.length > 0 && (

          <section className="mx-auto my-20 max-w-7xl px-4 sm:px-6 lg:px-8">

            <h2 className="mb-10 text-center text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
              You Might Also Like
            </h2>

            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">

              {relatedProducts.map(
                (
                  relatedProduct: ProductType,
                ) => (

                  <Product
                    key={
                      relatedProduct._id
                    }
                    product={
                      relatedProduct
                    }
                  />

                ),
              )}

            </div>

          </section>

        )}

      

      {showReviewModal && (

        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">

          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">

            <div className="mb-6 flex items-center justify-between">

              <div>

                <h2 className="text-2xl font-bold">
                  Write a Review
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  Share your experience with this product
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  setShowReviewModal(
                    false,
                  )
                }
                className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-xl transition hover:bg-neutral-200"
              >
                ×
              </button>

            </div>

            <form
              onSubmit={
                handleWriteReview
              }
            >

              <div className="mb-6">

                <label className="mb-3 block text-sm font-semibold">
                  Your Rating
                </label>

                <div className="flex items-center gap-2">

                  {Array.from({
                    length: 5,
                  }).map(
                    (_, index) => {

                      const starNumber =
                        index + 1;

                      return (

                        <button
                          key={
                            starNumber
                          }
                          type="button"
                          onClick={() =>
                            setReviewRating(
                              starNumber,
                            )
                          }
                          className="flex h-11 w-11 items-center justify-center transition-transform hover:scale-110"
                        >

                          <Star
                            className={`h-8 w-8 ${
                              starNumber <=
                              reviewRating
                                ? "fill-amber-400 text-amber-400"
                                : "text-neutral-300"
                            }`}
                          />

                        </button>

                      );
                    },
                  )}

                  <span className="ml-2 text-sm font-semibold text-neutral-600">
                    {reviewRating}/5
                  </span>

                </div>

              </div>

              <div className="mb-6">

                <label
                  htmlFor="review"
                  className="mb-2 block text-sm font-semibold"
                >
                  Your Review
                </label>

                <textarea
                  id="review"
                  value={
                    reviewText
                  }
                  onChange={(e) =>
                    setReviewText(
                      e.target.value,
                    )
                  }
                  placeholder="What do you think about this product?"
                  rows={5}
                  className="w-full resize-none rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm outline-none transition focus:border-black focus:bg-white"
                />

              </div>

              {reviewError && (
                <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {reviewError}
                </div>
              )}

              {reviewSuccess && (
                <div className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-600">
                  {reviewSuccess}
                </div>
              )}

              <div className="flex gap-3">

                <button
                  type="button"
                  onClick={() =>
                    setShowReviewModal(
                      false,
                    )
                  }
                  className="flex-1 rounded-full border border-neutral-300 py-3 text-sm font-semibold transition hover:bg-neutral-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    reviewLoading
                  }
                  className="flex-1 rounded-full bg-black py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-400"
                >
                  {reviewLoading
                    ? "Submitting..."
                    : "Submit Review"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      

      {editingReview && (

        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">

          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">

            <div className="mb-6 flex items-center justify-between">

              <div>

                <h2 className="text-2xl font-bold">
                  Edit Your Review
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  Update your rating and review
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  setEditingReview(
                    null,
                  )
                }
                className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-xl transition hover:bg-neutral-200"
              >
                ×
              </button>

            </div>

            <form
              onSubmit={
                handleUpdateReview
              }
            >

              <div className="mb-6">

                <label className="mb-3 block text-sm font-semibold">
                  Your Rating
                </label>

                <div className="flex items-center gap-2">

                  {Array.from({
                    length: 5,
                  }).map(
                    (_, index) => {

                      const starNumber =
                        index + 1;

                      return (

                        <button
                          key={
                            starNumber
                          }
                          type="button"
                          onClick={() =>
                            setEditRating(
                              starNumber,
                            )
                          }
                          className="flex h-11 w-11 items-center justify-center transition-transform hover:scale-110"
                        >

                          <Star
                            className={`h-8 w-8 ${
                              starNumber <=
                              editRating
                                ? "fill-amber-400 text-amber-400"
                                : "text-neutral-300"
                            }`}
                          />

                        </button>

                      );
                    },
                  )}

                  <span className="ml-2 text-sm font-semibold text-neutral-600">
                    {editRating}/5
                  </span>

                </div>

              </div>

              <div className="mb-6">

                <label
                  htmlFor="edit-review"
                  className="mb-2 block text-sm font-semibold"
                >
                  Your Review
                </label>

                <textarea
                  id="edit-review"
                  value={
                    editText
                  }
                  onChange={(e) =>
                    setEditText(
                      e.target.value,
                    )
                  }
                  rows={5}
                  className="w-full resize-none rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm outline-none transition focus:border-black focus:bg-white"
                />

              </div>

              {editError && (
                <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {editError}
                </div>
              )}

              <div className="flex gap-3">

                <button
                  type="button"
                  onClick={() =>
                    setEditingReview(
                      null,
                    )
                  }
                  className="flex-1 rounded-full border border-neutral-300 py-3 text-sm font-semibold transition hover:bg-neutral-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    editLoading
                  }
                  className="flex-1 rounded-full bg-black py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-400"
                >
                  {editLoading
                    ? "Updating..."
                    : "Update Review"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}