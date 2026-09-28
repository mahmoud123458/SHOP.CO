"use client";

import Link from "next/link";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";
import useCart from "@/Hooks/useCart";
import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";

export default function CartPage() {
  const {
    cart,
    loading,
    updateCart,
    removeFromCart,
    clearCart,
  } = useCart();

  if (loading && !cart) {
    return <LoadingScreen />;
  }

  if (!cart || cart.products.length === 0) {
    return (
      <section className="container mx-auto px-4 py-12 sm:py-20">
        <div className="mx-auto flex max-w-md flex-col items-center text-center">
          <ShoppingBag className="mb-5 h-16 w-16 text-neutral-300" />

          <h1 className="text-3xl font-bold">
            Your Cart is Empty
          </h1>

          <p className="mt-3 text-neutral-500">
            You have not added anything to your cart yet.
          </p>

          <Link
            href="/shop"
            className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-black px-8 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-8 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 sm:mb-8">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Shopping Cart
          </h1>

          <p className="mt-1 text-sm text-neutral-500">
            {cart.products.length} different items
          </p>
        </div>

        <button
          onClick={clearCart}
          disabled={loading}
          className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-red-500 transition hover:text-red-700 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
          Clear Cart
        </button>
      </div>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        
        <div className="space-y-4">
          {cart.products.map((item) => (
            <div
              key={item.product._id}
              className="rounded-2xl border border-neutral-200 bg-white p-3 sm:p-4"
            >
              <div className="flex min-w-0 gap-3 sm:gap-4">
                <Link
                  href={`/product/${item.product._id}`}
                  className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-28 sm:w-28"
                >
                  <img
                    src={item.product.imageCover}
                    alt={item.product.title}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-4">
                    <div className="min-w-0">
                      <Link
                        href={`/product/${item.product._id}`}
                        className="line-clamp-2 text-sm font-bold [overflow-wrap:anywhere] hover:underline sm:text-base"
                      >
                        {item.product.title}
                      </Link>

                      <p className="mt-2 text-lg font-bold">
                        ${item.price}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        removeFromCart(item.product._id)
                      }
                      disabled={loading}
                      aria-label={`Remove ${item.product.title} from cart`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:text-red-500"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>

                  
                  <div className="mt-3 flex flex-wrap items-center gap-3 sm:mt-4">
                    <div className="flex items-center rounded-full border border-neutral-300">
                      <button
                        onClick={() =>
                          updateCart(
                            item.product._id,
                            item.count - 1
                          )
                        }
                        disabled={loading || item.count <= 1}
                        aria-label={`Decrease quantity of ${item.product.title}`}
                        className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-neutral-100 disabled:opacity-30"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <span className="w-8 text-center text-sm font-semibold">
                        {item.count}
                      </span>

                      <button
                        onClick={() =>
                          updateCart(
                            item.product._id,
                            item.count + 1
                          )
                        }
                        disabled={loading}
                        aria-label={`Increase quantity of ${item.product.title}`}
                        className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-neutral-100 disabled:opacity-30"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <span className="text-sm text-neutral-500">
                      ${(item.price * item.count).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        
        <div className="h-fit rounded-2xl border border-neutral-200 p-4 sm:p-6">
          <h2 className="text-xl font-bold">
            Order Summary
          </h2>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-neutral-500">
                Products
              </span>

              <span className="font-medium">
                {cart.products.length}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-neutral-500">
                Total Quantity
              </span>

              <span className="font-medium">
                {cart.products.reduce(
                  (total, item) =>
                    total + item.count,
                  0
                )}
              </span>
            </div>

            <div className="border-t border-neutral-200 pt-4">
              <div className="flex justify-between">
                <span className="text-base font-semibold">
                  Total
                </span>

                <span className="text-xl font-bold">
                  ${cart.totalCartPrice}
                </span>
              </div>
            </div>
          </div>

          <Link
            href={`/checkout`}
            className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-black text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </section>
  );
}