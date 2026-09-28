"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";
import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";
import { getUserIdFromToken, isValidUserId } from "@/lib/auth";

type Order = {
  _id: string;
  totalOrderPrice: number;
  paymentMethodType: string;
  isPaid: boolean;
  isDelivered: boolean;
  createdAt: string;
  cartItems: {
    count: number;
    price: number;
    product: {
      title: string;
      imageCover: string;
    };
  }[];
};

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [printingOrderId, setPrintingOrderId] = useState<string | null>(null);

  useEffect(() => {
    const getOrders = async () => {
      const token = Cookies.get("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const cookieUserId = Cookies.get("userId");
        const userId = isValidUserId(cookieUserId)
          ? cookieUserId
          : getUserIdFromToken(token);

        if (!userId) {
          setErrorMessage(
            "We couldn't identify your account. Please log out and log in again.",
          );
          return;
        }

        const response = await axios.get<
          Order[] | { data?: Order[] }
        >(
          `https://ecommerce.routemisr.com/api/v1/orders/user/${userId}`,
          {
            headers: {
              token,
            },
          },
        );

        const userOrders = Array.isArray(response.data)
          ? response.data
          : response.data.data;

        if (!Array.isArray(userOrders)) {
          throw new Error("The orders request returned an invalid response.");
        }

        setOrders(userOrders);
      } catch (error) {
        setErrorMessage(
          axios.isAxiosError(error)
            ? error.response?.data?.message ||
                "Couldn't load your orders. Please try again."
            : error instanceof Error
              ? error.message
              : "Couldn't load your orders. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    void getOrders();
  }, [router]);

  useEffect(() => {
    if (!printingOrderId) {
      return;
    }

    const handleAfterPrint = () => setPrintingOrderId(null);
    window.addEventListener("afterprint", handleAfterPrint);
    window.print();

    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, [printingOrderId]);

  if (loading) {
    return <LoadingScreen />;
  }

  if (errorMessage) {
    return (
      <section className="container mx-auto flex-1 px-4 py-12 text-center sm:py-20">
        <h1 className="text-2xl font-bold sm:text-3xl">My Orders</h1>
        <p role="alert" className="mt-4 text-red-600">
          {errorMessage}
        </p>
        <Link
          href="/login"
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-black px-8 py-3 text-sm font-medium text-white"
        >
          Login again
        </Link>
      </section>
    );
  }

  if (!orders.length) {
    return (
      <section className="container mx-auto px-4 py-12 text-center sm:py-20">
        <h1 className="text-2xl font-bold sm:text-3xl">My Orders</h1>

        <p className="mt-3 text-neutral-500">
          You don&apos;t have any orders yet.
        </p>

        <Link
          href="/shop"
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-black px-8 py-3 text-sm font-medium text-white"
        >
          Start Shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-8 sm:py-10">
      <h1 className="mb-6 text-2xl font-bold sm:mb-8 sm:text-3xl">My Orders</h1>

      <div className="space-y-5">
        {orders.map((order) => (
          <div
            key={order._id}
            className={`rounded-2xl border border-neutral-200 p-4 sm:p-6 ${
              printingOrderId === order._id ? "print-receipt-target" : ""
            }`}
          >
            <div className="print-receipt-header mb-6 hidden border-b border-neutral-200 pb-5">
              <p className="text-xl font-bold tracking-tight">SHOP.CO</p>
              <p className="mt-1 text-sm text-neutral-500">Order receipt</p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
              <div>
                <p className="text-xs text-neutral-400">Order ID</p>
                <p className="mt-1 break-all font-semibold">{order._id}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end sm:gap-4">
                <div className="sm:text-right">
                  <p className="text-xs text-neutral-400">Date</p>
                  <p className="mt-1 font-medium">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPrintingOrderId(order._id)}
                  className="no-print inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium transition hover:border-black"
                >
                  <Printer className="h-4 w-4" />
                  Print receipt
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  order.isPaid
                    ? "bg-green-50 text-green-600"
                    : "bg-yellow-50 text-yellow-600"
                }`}
              >
                {order.isPaid ? "Paid" : "Not Paid"}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  order.isDelivered
                    ? "bg-green-50 text-green-600"
                    : "bg-blue-50 text-blue-600"
                }`}
              >
                {order.isDelivered ? "Delivered" : "Processing"}
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {order.cartItems?.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 sm:flex sm:items-center sm:gap-4"
                >
                  <img
                    src={item.product.imageCover}
                    alt={item.product.title}
                    className="row-span-2 h-14 w-14 rounded-xl object-cover sm:h-16 sm:w-16"
                  />

                  <div className="min-w-0 sm:flex-1">
                    <p className="font-medium [overflow-wrap:anywhere]">{item.product.title}</p>

                    <p className="text-sm text-neutral-500">
                      Quantity: {item.count}
                    </p>
                  </div>

                  <p className="col-start-2 font-semibold sm:ml-auto">
                    ${(item.price * item.count).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-1 border-t border-neutral-200 pt-5 sm:flex-row sm:justify-between">
              <span className="font-semibold">Payment method</span>
              <span className="capitalize">{order.paymentMethodType}</span>
            </div>

            <div className="mt-6 flex flex-col gap-1 border-t border-neutral-200 pt-5 sm:flex-row sm:justify-between">
              <span className="font-semibold">Total</span>

              <span className="text-xl font-bold">
                ${order.totalOrderPrice}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
