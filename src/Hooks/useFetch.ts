"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export default function useFetch(endPoint: string) {
  const [data, setData] = useState<any[]>([]);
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

        setData(response.data.data || []);
      } catch (error) {
        console.error("API ERROR:", error);
        setData([]);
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