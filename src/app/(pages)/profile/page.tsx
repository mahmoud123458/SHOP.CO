"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Camera } from "lucide-react";
import {
  clearAuthCookies,
  getAuthCookie,
  notifyAuthStateChanged,
  saveUserProfile,
  useAuthToken,
  useStoredUserProfile,
} from "@/lib/auth";

const API_URL = "https://ecommerce.routemisr.com/api/v1";

type ProfileClaims = {
  id?: string;
  name?: string;
  email?: string;
};

type UpdatedUser = {
  name?: string;
  email?: string;
  photo?: string;
  image?: string;
  avatar?: string;
};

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

export default function ProfilePage() {
  const router = useRouter();
  const token = useAuthToken();
  const storedProfile = useStoredUserProfile();
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [selectedPhotoName, setSelectedPhotoName] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const { profile, loadError } = useMemo(() => {
    if (!token) {
      return { profile: null, loadError: "" };
    }

    try {
      const claims = jwtDecode<ProfileClaims>(token);
      const id = claims.id || getAuthCookie("userId");

      if (!id) {
        return {
          profile: null,
          loadError:
            "Your account details could not be loaded. Please log in again.",
        };
      }

      return {
        profile: {
          id,
          name: storedProfile?.name || claims.name || "",
          email: storedProfile?.email || claims.email || "",
          photo: storedProfile?.photo || "",
        },
        loadError: "",
      };
    } catch {
      return {
        profile: null,
        loadError: "Your session is invalid. Please log in again.",
      };
    }
  }, [storedProfile, token]);

  useEffect(() => {
    if (!token) {
      router.replace("/login");
    }
  }, [router, token]);

  const handleLogout = () => {
    clearAuthCookies();
    notifyAuthStateChanged();
    router.replace("/login");
  };

  const handleProfileUpdate = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (!token) {
      router.replace("/login");
      return;
    }

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const photo = form.get("photo");

    if (photo instanceof File && photo.size > 10 * 1024 * 1024) {
      setProfileError("Choose a profile image no larger than 10 MB.");
      return;
    }
    if (
      photo instanceof File &&
      photo.size > 0 &&
      !["image/jpeg", "image/png", "image/webp"].includes(photo.type)
    ) {
      setProfileError("Choose a JPG, PNG, or WebP profile image.");
      return;
    }

    try {
      setIsSavingProfile(true);
      setProfileError("");
      setProfileMessage("");

      const updateData = new FormData();
      updateData.append("name", name);
      updateData.append("email", email);
      if (photo instanceof File && photo.size > 0) {
        updateData.append("photo", photo);
      }

      const response = await axios.put(
        `${API_URL}/users/updateMe/`,
        updateData,
        { headers: { token } },
      );
      const userData: UpdatedUser =
        response.data?.user ??
        response.data?.data?.user ??
        response.data?.data ??
        {};
      if (typeof response.data?.token === "string") {
        Cookies.set("token", response.data.token, {
          expires: 7,
          sameSite: "lax",
        });
      }
      const remotePhoto = userData.photo || userData.image || userData.avatar;
      const localPreview =
        photo instanceof File && photo.size > 0
          ? await createProfilePhotoPreview(photo)
          : "";

      saveUserProfile({
        name: userData.name || name,
        email: userData.email || email,
        photo: remotePhoto || localPreview || profile?.photo || "",
      });
      setProfileMessage("Your profile has been updated.");
    } catch (error: unknown) {
      setProfileError(
        axios.isAxiosError(error)
          ? error.response?.data?.message ||
              "Couldn't update your profile. Please try again."
          : error instanceof Error
            ? error.message
            : "Couldn't update your profile. Please try again.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!token) {
      router.replace("/login");
      return;
    }

    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get("currentPassword") || "");
    const password = String(form.get("newPassword") || "");
    const rePassword = String(form.get("confirmPassword") || "");

    if (password !== rePassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }
    if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
        password,
      )
    ) {
      setPasswordError(
        "Use at least 8 characters, including uppercase, lowercase, number, and special character.",
      );
      return;
    }

    try {
      setIsChangingPassword(true);
      setPasswordError("");
      setPasswordMessage("");
      const response = await axios.put(
        `${API_URL}/users/changeMyPassword`,
        { currentPassword, password, rePassword },
        { headers: { token } },
      );

      if (typeof response.data?.token === "string") {
        Cookies.set("token", response.data.token, {
          expires: 7,
          sameSite: "lax",
        });
      }
      notifyAuthStateChanged();
      formElement.reset();
      setPasswordMessage("Your password has been changed.");
    } catch (error: unknown) {
      setPasswordError(
        axios.isAxiosError(error)
          ? error.response?.data?.message ||
              "Couldn't change your password. Please try again."
          : error instanceof Error
            ? error.message
            : "Couldn't change your password. Please try again.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16">
        <div className="rounded-3xl border border-neutral-200 p-8 text-center">
          <h1 className="text-2xl font-bold">Unable to load your profile</h1>
          <p className="mt-3 text-neutral-500">{loadError}</p>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-full bg-black px-6 py-3 text-sm font-medium text-white"
          >
            Login
          </Link>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main
        className="flex flex-1 items-center justify-center px-4 py-16"
        aria-live="polite"
      >
        <p className="text-sm text-neutral-500">Loading your profile...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-12">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
          <p className="text-sm font-medium uppercase tracking-wider text-neutral-500">
            My account
          </p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Profile</h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
        className="min-h-11 shrink-0 rounded-full border border-neutral-300 px-4 py-2.5 text-sm font-medium transition hover:border-black sm:px-5"
        >
          Log out
        </button>
      </div>

    <section className="mt-6 rounded-2xl border border-neutral-200 p-4 sm:mt-8 sm:rounded-3xl sm:p-8">
      <div className="mb-6 flex items-center gap-3 sm:mb-7 sm:gap-4">
          {profile.photo ? (
            <img
              src={profile.photo}
              alt={`${profile.name || "Your"} profile`}
            className="h-16 w-16 shrink-0 rounded-full object-cover sm:h-20 sm:w-20"
            />
          ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-2xl font-semibold text-neutral-600 sm:h-20 sm:w-20">
              {profile.name.charAt(0).toUpperCase() || "U"}
            </div>
          )}
        <div className="min-w-0">
            <h2 className="text-lg font-semibold">Account details</h2>
          <p className="mt-1 text-sm leading-5 text-neutral-500">
              Update your name, email, and profile photo.
            </p>
          </div>
        </div>

        {profileError && (
          <p
            role="alert"
            className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {profileError}
          </p>
        )}
        {profileMessage && (
          <p
            role="status"
            className="mb-5 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {profileMessage}
          </p>
        )}

        <form
          key={`${profile.id}-${profile.name}-${profile.email}`}
          onSubmit={handleProfileUpdate}
          className="space-y-5"
        >
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-black"
            >
              Username
            </label>
            <input
              id="name"
              name="name"
              type="text"
              minLength={3}
              maxLength={20}
              required
              defaultValue={profile.name}
              className="min-h-12 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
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
              autoComplete="email"
              required
              defaultValue={profile.email}
              className="min-h-12 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>
          <div>
            <label
              htmlFor="photo"
              className="mb-2 block text-sm font-medium text-black"
            >
              Profile photo
            </label>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-neutral-300 px-4 py-3 text-sm text-neutral-600 hover:border-black">
              <Camera className="h-5 w-5 shrink-0" />
              <span className="min-w-0 break-all">
                {selectedPhotoName || "Choose an image (max 10 MB)"}
              </span>
              <input
                id="photo"
                name="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) =>
                  setSelectedPhotoName(event.currentTarget.files?.[0]?.name ?? "")
                }
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={isSavingProfile}
            className="flex h-12 w-full items-center justify-center rounded-full bg-black text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSavingProfile ? "Saving changes..." : "Save profile"}
          </button>
        </form>
      </section>

      <section className="mt-5 rounded-2xl border border-neutral-200 p-4 sm:mt-6 sm:rounded-3xl sm:p-8">
        <h2 className="text-lg font-semibold">Change password</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Enter your current password, then choose a new one.
        </p>

        {passwordError && (
          <p
            role="alert"
            className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {passwordError}
          </p>
        )}
        {passwordMessage && (
          <p
            role="status"
            className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {passwordMessage}
          </p>
        )}

        <form onSubmit={handlePasswordChange} className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="currentPassword"
              className="mb-2 block text-sm font-medium text-black"
            >
              Current password
            </label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
              className="min-h-12 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>
          <div>
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-medium text-black"
            >
              New password
            </label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              className="min-h-12 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-black"
            >
              Confirm new password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              className="min-h-12 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>
          <button
            type="submit"
            disabled={isChangingPassword}
            className="flex h-12 w-full items-center justify-center rounded-full border border-black text-sm font-medium text-black transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isChangingPassword ? "Updating password..." : "Change password"}
          </button>
        </form>
      </section>

      <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row">
        <Link
          href="/allorders"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
        >
          View my orders
        </Link>
        <Link
          href="/forgot-password"
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-neutral-300 px-6 py-3 text-sm font-medium transition hover:border-black"
        >
          Forgot password?
        </Link>
      </div>
    </main>
  );
}
