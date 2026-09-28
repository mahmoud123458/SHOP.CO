"use client";

import { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import useCart from "@/Hooks/useCart";

export default function CheckoutPage() {
  const router = useRouter();

  const { cart, loading } = useCart();

  const [checkoutLoading, setCheckoutLoading] =
    useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const handleCheckout = async () => {
    const token = Cookies.get("token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!cart?._id) {
      return;
    }

    try {
      setCheckoutLoading(true);
      setCheckoutError("");

      const response = await axios.post(
        `https://ecommerce.routemisr.com/api/v1/orders/checkout-session/${cart._id}?url=${encodeURIComponent(window.location.origin)}`,
        {},
        {
          headers: {
            token,
          },
        }
      );

      const checkoutUrl =
        response.data?.session?.url;

      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        setCheckoutError("Couldn't start checkout. Please try again.");
      }
    } catch (error: unknown) {
      setCheckoutError(
        axios.isAxiosError(error)
          ? error.response?.data?.message ||
              "Couldn't start checkout. Please try again."
          : error instanceof Error
            ? error.message
            : "Couldn't start checkout. Please try again.",
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (!cart || cart.products.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 text-center sm:py-20">
        <h1 className="text-2xl font-bold sm:text-3xl">
          Your cart is empty
        </h1>
      </div>
    );
  }

  return (
    <section className="container mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <h1 className="text-2xl font-bold sm:text-3xl">
        Checkout
      </h1>

      <div className="mt-6 rounded-2xl border border-neutral-200 p-4 sm:mt-8 sm:p-6">
        {checkoutError && (
          <p
            role="alert"
            className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {checkoutError}
          </p>
        )}

        <div className="space-y-4">
          {cart.products.map((item) => (
            <div
              key={item.product._id}
              className="flex flex-col gap-1 border-b border-neutral-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
            >
              <div className="min-w-0">
                <p className="font-medium [overflow-wrap:anywhere]">
                  {item.product.title}
                </p>

                <p className="text-sm text-neutral-500">
                  Qty: {item.count}
                </p>
              </div>

              <p className="shrink-0 font-semibold">
                ${(item.price * item.count).toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-neutral-200 pt-5">
          <div className="flex flex-wrap justify-between gap-2 text-lg font-bold">
            <span>Total</span>

            <span>
              ${cart.totalCartPrice}
            </span>
          </div>
        </div>

        <button
          onClick={handleCheckout}
          disabled={
            checkoutLoading ||
            loading
          }
          className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-black text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {checkoutLoading
            ? "Redirecting..."
            : "Pay with Stripe"}
        </button>
      </div>
    </section>
  );
}