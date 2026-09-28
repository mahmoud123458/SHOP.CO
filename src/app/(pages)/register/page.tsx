"use client";

import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { ImagePlus, X } from "lucide-react";
import {
  getUserIdFromToken,
  isValidUserId,
  saveUserProfile,
} from "@/lib/auth";

const API_URL = "https://ecommerce.routemisr.com/api/v1";

async function createProfilePhotoPreview(file: File) {
  const image = await createImageBitmap(file);
  const maxDimension = 256;
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d");

  if (!context) {
    image.close();
    throw new Error("Couldn't create a profile image preview.");
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const previewBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Couldn't create a profile image preview.")),
      "image/jpeg",
      0.75,
    );
  });

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Couldn't preview the selected image."));
    reader.onerror = () => reject(new Error("Couldn't read the selected image."));
    reader.readAsDataURL(previewBlob);
  });
}

export default function Register() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [pendingSignup, setPendingSignup] = useState<{
    token: string;
    userId?: string;
    name: string;
    email: string;
    photo: string;
    photoFile: File | null;
  } | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoError, setPhotoError] = useState("");

  const handlePhotoChange = async (file: File | null) => {
    if (!file) return;

    if (! ["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("Choose a JPG, PNG, or WebP profile image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError("Choose a profile image no larger than 10 MB.");
      return;
    }

    try {
      const preview = await createProfilePhotoPreview(file);
      setSelectedPhoto(file);
      setPhotoPreview(preview);
      setPhotoError("");
    } catch {
      setPhotoError("Couldn't preview this image. Please choose another.");
    }
  };

  const sendVerificationCode = async (email: string) => {
    const { data } = await axios.post(`${API_URL}/auth/forgotPasswords`, {
      email,
    });

    if (data.status !== "Success") {
      throw new Error(data.message || "Couldn't send the verification code.");
    }
  };

  const initialValues = {
    name: "",
    email: "",
    password: "",
    rePassword: "",
    phone: "",
  };

  const validationSchema = Yup.object({
    name: Yup.string()
      .required("Name is required")
      .min(3, "Name must be at least 3 characters")
      .max(20, "Name must be less than 21 characters"),

    email: Yup.string()
      .required("Email is required")
      .email("Enter a valid email"),

    password: Yup.string()
      .required("Password is required")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        "Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char.",
      ),

    rePassword: Yup.string()
      .required("Please confirm your password")
      .oneOf([Yup.ref("password")], "Passwords do not match"),

    phone: Yup.string()
      .required("Phone is required")
      .matches(/^01[0125][0-9]{8}$/, "Enter a valid Egyptian phone number"),
  });

  const onSubmit = async (values: typeof initialValues) => {
    try {
      setIsLoading(true);
      setErrMsg("");

      const { data } = await axios.post(`${API_URL}/auth/signup`, values);

      if (data.message === "success" && typeof data.token === "string") {
        const userId = isValidUserId(data.user?._id)
          ? data.user._id
          : getUserIdFromToken(data.token);

        setPendingSignup({
          token: data.token,
          userId,
          name: data.user?.name || values.name,
          email: data.user?.email || values.email,
          photo: photoPreview || data.user?.photo || "",
          photoFile: selectedPhoto,
        });
        setIsOtpStep(true);
        setVerificationCode("");
        await sendVerificationCode(values.email);
      } else {
        throw new Error("Registration couldn't be completed. Please try again.");
      }
    } catch (error: unknown) {
      setErrMsg(
        axios.isAxiosError(error)
          ? error.response?.data?.message ||
              "Couldn't send the verification code. Please try again."
          : error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const verifySignupCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pendingSignup) {
      setErrMsg("Please submit the registration form again.");
      setIsOtpStep(false);
      return;
    }

    try {
      setIsVerifyingOtp(true);
      setErrMsg("");
      const { data } = await axios.post(`${API_URL}/auth/verifyResetCode`, {
        resetCode: verificationCode.trim(),
      });
      if (data.status !== "Success") {
        throw new Error(data.message || "The verification code is invalid.");
      }

      let profilePhoto = pendingSignup.photo;
      let authToken = pendingSignup.token;

      if (pendingSignup.photoFile) {
        const updateData = new FormData();
        updateData.append("name", pendingSignup.name);
        updateData.append("email", pendingSignup.email);
        updateData.append("photo", pendingSignup.photoFile);

        try {
          const { data: profileData } = await axios.put(
            `${API_URL}/users/updateMe/`,
            updateData,
            { headers: { token: pendingSignup.token } },
          );
          const updatedUser =
            profileData?.user ??
            profileData?.data?.user ??
            profileData?.data ??
            {};
          profilePhoto =
            updatedUser.photo ||
            updatedUser.image ||
            updatedUser.avatar ||
            profilePhoto;
          if (typeof profileData?.token === "string") {
            authToken = profileData.token;
          }
        } catch (photoUploadError) {
          console.error("Registration photo upload failed:", photoUploadError);
        }
      }

      Cookies.set("token", authToken, {
        expires: 7,
        sameSite: "lax",
      });
      if (pendingSignup.userId) {
        Cookies.set("userId", pendingSignup.userId, {
          expires: 7,
          sameSite: "lax",
        });
      } else {
        Cookies.remove("userId");
      }
      saveUserProfile({
        name: pendingSignup.name,
        email: pendingSignup.email,
        photo: profilePhoto,
      });
      router.push("/");
    } catch (error: unknown) {
      setErrMsg(
        axios.isAxiosError(error)
          ? error.response?.data?.message || "The verification code is invalid."
          : error instanceof Error
            ? error.message
            : "The verification code is invalid.",
      );
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const resendSignupCode = async () => {
    if (!pendingSignup) {
      return;
    }

    try {
      setIsLoading(true);
      setErrMsg("");
      await sendVerificationCode(pendingSignup.email);
      setVerificationCode("");
    } catch (error: unknown) {
      setErrMsg(
        axios.isAxiosError(error)
          ? error.response?.data?.message ||
              "Couldn't resend the code. Please try again."
          : "Couldn't resend the code. Please try again.",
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
            Create an account
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Sign up to start shopping with us
          </p>
        </div>

        
        <div className="rounded-2xl border border-neutral-200 p-4 shadow-sm sm:rounded-3xl sm:p-8">
          {errMsg && (
            <div className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {errMsg}
            </div>
          )}

          {isOtpStep ? (
            <form onSubmit={verifySignupCode} className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">Verify your email</h2>
                <p className="mt-2 break-words text-sm text-neutral-500">
                  Enter the reset code sent to {pendingSignup?.email}.
                </p>
              </div>
              <div>
                <label
                  htmlFor="verificationCode"
                  className="mb-2 block text-sm font-medium text-black"
                >
                  Verification code
                </label>
                <input
                  id="verificationCode"
                  name="verificationCode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={verificationCode}
                  onChange={(event) => setVerificationCode(event.target.value)}
                  className="min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
                />
              </div>
              <button
                type="submit"
                disabled={isVerifyingOtp || isLoading}
                className="flex h-12 w-full items-center justify-center rounded-full bg-black text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isVerifyingOtp ? "Verifying..." : "Verify and continue"}
              </button>
              <button
                type="button"
                onClick={resendSignupCode}
                disabled={isLoading || isVerifyingOtp}
                className="min-h-11 w-full text-sm font-semibold text-black hover:underline disabled:opacity-50"
              >
                {isLoading ? "Sending code..." : "Resend code"}
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="profilePhoto"
                className="mb-2 block text-sm font-medium text-black"
              >
                Profile photo <span className="text-neutral-500">(optional)</span>
              </label>
              <div className="flex items-center gap-4">
                {photoPreview ? (
                  <Image
                    src={photoPreview}
                    alt="Selected profile photo"
                    width={64}
                    height={64}
                    unoptimized
                    className="h-16 w-16 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                    <ImagePlus aria-hidden="true" size={24} />
                  </div>
                )}
                <input
                  id="profilePhoto"
                  name="profilePhoto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0] ?? null;
                    event.currentTarget.value = "";
                    void handlePhotoChange(file);
                  }}
                  className="min-w-0 flex-1 text-sm text-neutral-600 file:mr-3 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-neutral-800"
                />
                {selectedPhoto && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPhoto(null);
                      setPhotoPreview("");
                      setPhotoError("");
                    }}
                    aria-label="Remove profile photo"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-black"
                  >
                    <X aria-hidden="true" size={18} />
                  </button>
                )}
              </div>
              {photoError && (
                <p role="alert" className="mt-2 text-xs text-red-500">
                  {photoError}
                </p>
              )}
            </div>

            
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-black"
              >
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-black ${
                  touched.name && errors.name
                    ? "border-red-500"
                    : "border-neutral-300"
                }`}
              />

              {touched.name && errors.name && (
                <p className="mt-1 text-xs text-red-500">{errors.name}</p>
              )}
            </div>

            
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
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-black"
              >
                Phone
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="01xxxxxxxxx"
                value={values.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-black ${
                  touched.phone && errors.phone
                    ? "border-red-500"
                    : "border-neutral-300"
                }`}
              />

              {touched.phone && errors.phone && (
                <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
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

            
            <div>
              <label
                htmlFor="rePassword"
                className="mb-2 block text-sm font-medium text-black"
              >
                Confirm Password
              </label>

              <input
                id="rePassword"
                name="rePassword"
                type="password"
                placeholder="Confirm your password"
                value={values.rePassword}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-black ${
                  touched.rePassword && errors.rePassword
                    ? "border-red-500"
                    : "border-neutral-300"
                }`}
              />

              {touched.rePassword && errors.rePassword && (
                <p className="mt-1 text-xs text-red-500">{errors.rePassword}</p>
              )}
            </div>

            
            <button
              type="submit"
              disabled={isLoading}
              className="flex h-12 w-full items-center justify-center rounded-full bg-black text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Creating account..." : "Create Account"}
            </button>
          </form>
          )}

          
          <div className="mt-6 text-center text-sm text-neutral-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center font-semibold text-black hover:underline"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
