"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export default function useFetch<T = any[]>(
  endPoint: string,
  initialData: T = [] as T,
) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getData() {
      try {
        setLoading(true);

        const response = await axios.get(
          `https://ecommerce.routemisr.com/api/v1/${endPoint}`
        );

        console.log("ENDPOINT:", endPoint);
        console.log("API RESPONSE:", response.data);

        setData(response.data.data ?? initialData);
      } catch (error) {
        console.error("API ERROR:", error);
        setData(initialData);
      } finally {
        setLoading(false);
      }
    }

    getData();
  }, [endPoint]);

  return {
    data,
    loading,
  };
}