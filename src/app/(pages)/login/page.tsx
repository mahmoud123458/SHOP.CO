"use client";

import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import {
  getUserIdFromToken,
  isValidUserId,
  saveUserProfile,
} from "@/lib/auth";

export default function Login() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  const initialValues = {
    email: "",
    password: "",
  };

  const validationSchema = Yup.object({
    email: Yup.string()
      .required("Email is required")
      .email("Enter a valid email"),

    password: Yup.string()
      .required("Password is required")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        "Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char.",
      ),
  });

  const onSubmit = async (values: typeof initialValues) => {
    try {
      setIsLoading(true);
      setErrMsg("");

      const { data } = await axios.post(
        "https://ecommerce.routemisr.com/api/v1/auth/signin",
        values,
      );

      console.log(data);

      if (data.message === "success") {
        Cookies.set("token", data.token, {
          expires: 7,
          sameSite: "lax",
        });

        const userId = isValidUserId(data.user?._id)
          ? data.user._id
          : getUserIdFromToken(data.token);

        if (userId) {
          Cookies.set("userId", userId, {
            expires: 7,
            sameSite: "lax",
          });
        } else {
          Cookies.remove("userId");
        }

        saveUserProfile({
          name: data.user?.name || "",
          email: data.user?.email || values.email,
          photo: data.user?.photo || "",
        });
        router.push("/");
      }
    } catch (error: unknown) {
      setErrMsg(
        axios.isAxiosError(error)
          ? error.response?.data?.message || "Invalid email or password."
          : "Invalid email or password.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const { handleSubmit, values, handleChange, errors, handleBlur, touched } =
    useFormik({
      initialValues,
      onSubmit,
      validationSchema,
    });

  return (
    <div className="min-h-[calc(100vh-80px)] bg-white px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-md">
        
        <div className="mb-6 text-center sm:mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Login to continue shopping
          </p>
        </div>

        
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-8">
          
          {errMsg && (
            <div className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {errMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-black"
              >
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-black ${
                  touched.email && errors.email
                    ? "border-red-500"
                    : "border-neutral-300"
                }`}
              />

              {touched.email && errors.email && (
                <p className="mt-1 text-xs text-red-500">{errors.email}</p>
              )}
            </div>

            
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-black"
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-black ${
                  touched.password && errors.password
                    ? "border-red-500"
                    : "border-neutral-300"
                }`}
              />

              {touched.password && errors.password && (
                <p className="mt-1 text-xs text-red-500">{errors.password}</p>
              )}
            </div>

            
            <button
              type="submit"
              disabled={isLoading}
              className="flex h-12 w-full items-center justify-center rounded-full bg-black text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="mt-4 text-center text-sm">
            <Link
              href="/forgot-password"
              className="inline-flex min-h-11 items-center font-semibold text-black hover:underline"
            >
              Forgot your password?
            </Link>
          </div>

          
          <div className="mt-6 text-center text-sm text-neutral-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center font-semibold text-black hover:underline"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
