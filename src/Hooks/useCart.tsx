"use client";

import axios from "axios";
import Cookies from "js-cookie";
import { useCallback, useEffect, useState } from "react";
import { AUTH_STATE_CHANGED_EVENT } from "@/lib/auth";

const API_URL = "https://ecommerce.routemisr.com/api/v1";

export type CartProduct = {
  _id: string;
  count: number;
  price: number;
  product: {
    _id: string;
    title: string;
    imageCover: string;
    price: number;
    ratingsAverage: number;
  };
};

export type CartData = {
  _id: string;
  cartOwner: string;
  products: CartProduct[];
  totalCartPrice: number;
};

export default function useCart() {
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(false);

  const getToken = () => Cookies.get("token");

  const getCart = useCallback(async () => {
    const token = getToken();

    if (!token) {
      setCart(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await axios.get(`${API_URL}/cart`, {
        headers: {
          token,
        },
      });

      if (getToken() === token) {
        setCart(response.data.data);
      }
    } catch (error) {
      console.log("Get cart error:", error);
      if (getToken() === token) {
        setCart(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  
  const addToCart = async (
    productId: string,
    count: number = 1
  ) => {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "You must login first",
      };
    }

    try {
      setLoading(true);

      
      const response = await axios.post(
        `${API_URL}/cart`,
        {
          productId,
        },
        {
          headers: {
            token,
          },
        }
      );

      
      let updatedCart = response.data.data;

      if (count > 1) {
        const addedProduct = updatedCart.products.find(
          (item: CartProduct) =>
            item.product._id === productId
        );

        if (addedProduct) {
          const currentCount = addedProduct.count;

          const updateResponse = await axios.put(
            `${API_URL}/cart/${productId}`,
            {
              count: currentCount + count - 1,
            },
            {
              headers: {
                token,
              },
            }
          );

          updatedCart = updateResponse.data.data;
        }
      }

      setCart(updatedCart);

      window.dispatchEvent(new Event("cartUpdated"));

      return {
        success: true,
        data: updatedCart,
      };
    } catch (error: any) {
      console.log("Add to cart error:", error);

      return {
        success: false,
        message:
          error?.response?.data?.message ||
          "Something went wrong",
      };
    } finally {
      setLoading(false);
    }
  };

  
  const updateCart = async (
    productId: string,
    count: number
  ) => {
    const token = getToken();

    if (!token) {
      return;
    }

    
    if (count < 1) {
      return removeFromCart(productId);
    }

    try {
      setLoading(true);

      const response = await axios.put(
        `${API_URL}/cart/${productId}`,
        {
          count,
        },
        {
          headers: {
            token,
          },
        }
      );

      setCart(response.data.data);

      window.dispatchEvent(new Event("cartUpdated"));

      return response.data.data;
    } catch (error) {
      console.log("Update cart error:", error);
    } finally {
      setLoading(false);
    }
  };

  
  const removeFromCart = async (
    productId: string
  ) => {
    const token = getToken();

    if (!token) {
      return;
    }

    try {
      setLoading(true);

      const response = await axios.delete(
        `${API_URL}/cart/${productId}`,
        {
          headers: {
            token,
          },
        }
      );

      setCart(response.data.data);

      window.dispatchEvent(new Event("cartUpdated"));

      return response.data.data;
    } catch (error) {
      console.log("Remove cart error:", error);
    } finally {
      setLoading(false);
    }
  };

  
  const clearCart = async () => {
    const token = getToken();

    if (!token) {
      return;
    }

    try {
      setLoading(true);

      const response = await axios.delete(
        `${API_URL}/cart`,
        {
          headers: {
            token,
          },
        }
      );

      setCart(response.data.data);

      window.dispatchEvent(new Event("cartUpdated"));

      return response.data.data;
    } catch (error) {
      console.log("Clear cart error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(getCart);

    const handleCartUpdated = () => {
      getCart();
    };
    const handleAuthStateChanged = () => {
      getCart();
    };

    window.addEventListener(
      "cartUpdated",
      handleCartUpdated
    );
    window.addEventListener(
      AUTH_STATE_CHANGED_EVENT,
      handleAuthStateChanged
    );

    return () => {
      window.removeEventListener(
        "cartUpdated",
        handleCartUpdated
      );
      window.removeEventListener(
        AUTH_STATE_CHANGED_EVENT,
        handleAuthStateChanged
      );
    };
  }, [getCart]);

  
  const cartCount = cart?.products?.length || 0;

  
  const totalQuantity =
    cart?.products?.reduce(
      (total, item) => total + item.count,
      0
    ) || 0;

  return {
    cart,
    cartCount,
    totalQuantity,
    loading,
    getCart,
    addToCart,
    updateCart,
    removeFromCart,
    clearCart,
  };
}