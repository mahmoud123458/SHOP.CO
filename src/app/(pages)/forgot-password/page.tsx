"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";

const API_URL = "https://ecommerce.routemisr.com/api/v1";

type ResetStep = "email" | "code" | "password" | "complete";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<ResetStep>("email");
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (step === "password" && newPassword !== confirmPassword) {
      setErrorMessage("The passwords do not match.");
      return;
    }
    if (
      step === "password" &&
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
        newPassword,
      )
    ) {
      setErrorMessage(
        "Use at least 8 characters, including uppercase, lowercase, number, and special character.",
      );
      return;
    }

    try {
      setIsLoading(true);

      if (step === "email") {
        const { data } = await axios.post(`${API_URL}/auth/forgotPasswords`, {
          email,
        });
        if (data.status !== "Success") {
          throw new Error(data.message || "Couldn't send the reset code.");
        }
        setStep("code");
        setSuccessMessage("A reset code has been sent to your email.");
      } else if (step === "code") {
        const { data } = await axios.post(`${API_URL}/auth/verifyResetCode`, {
          resetCode: resetCode.trim(),
        });
        if (data.status !== "Success") {
          throw new Error(data.message || "The reset code is invalid.");
        }
        setStep("password");
        setSuccessMessage("Code verified. Choose a new password.");
      } else {
        const { data } = await axios.put(`${API_URL}/auth/resetPassword`, {
          email,
          newPassword,
        });
        if (data.status !== "Success") {
          throw new Error(data.message || "Couldn't reset the password.");
        }
        setStep("complete");
        setSuccessMessage("Your password has been reset. You can log in now.");
      }
    } catch (error: unknown) {
      setErrorMessage(
        axios.isAxiosError(error)
          ? error.response?.data?.message ||
              "Something went wrong. Please try again."
          : error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const steps: ResetStep[] = ["email", "code", "password"];

  return (
    <main className="flex flex-1 items-center justify-center bg-white px-4 py-8 sm:py-12">
      <section className="w-full max-w-md">
        <header className="mb-6 text-center sm:mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
            Reset your password
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            {step === "email"
              ? "Enter your email and we'll send you a reset code."
              : step === "code"
                ? `Enter the reset code sent to ${email}.`
                : step === "password"
                  ? "Choose a new password for your account."
                  : "Your account password has been updated."}
          </p>
        </header>

        <div className="rounded-2xl border border-neutral-200 p-4 shadow-sm sm:rounded-3xl sm:p-8">
          <ol
            aria-label="Password reset progress"
            className="mb-7 grid grid-cols-3 gap-2 text-[0.6875rem] leading-tight text-neutral-400 sm:text-xs"
          >
            {steps.map((resetStep, index) => {
              const isComplete = steps.indexOf(step) > index;
              const isCurrent = step === resetStep;

              return (
                <li
                  key={resetStep}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`min-w-0 text-center ${
                    isComplete || isCurrent
                      ? "font-semibold text-black"
                      : undefined
                  }`}
                >
                  {index + 1}.{" "}
                  {resetStep === "email"
                    ? "Email"
                    : resetStep === "code"
                      ? "Verify code"
                      : "New password"}
                </li>
              );
            })}
          </ol>

          {errorMessage && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p
              role="status"
              className="mb-5 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              {successMessage}
            </p>
          )}

          {step === "complete" ? (
            <Link
              href="/login"
              className="flex h-12 w-full items-center justify-center rounded-full bg-black text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Go to login
            </Link>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {step === "email" && (
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-black"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="min-h-12 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>
            )}

            {step === "code" && (
              <div>
                <label
                  htmlFor="resetCode"
                  className="mb-2 block text-sm font-medium text-black"
                >
                  Reset code
                </label>
                <input
                  id="resetCode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={resetCode}
                  onChange={(event) => setResetCode(event.target.value)}
                  className="min-h-12 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>
            )}

            {step === "password" && (
              <>
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-2 block text-sm font-medium text-black"
                  >
                    New password
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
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
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="min-h-12 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex h-12 w-full items-center justify-center rounded-full bg-black text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading
                ? "Please wait..."
                : step === "email"
                  ? "Send reset code"
                  : step === "code"
                    ? "Verify code"
                    : "Update password"}
            </button>
          </form>
          )}

          {step !== "email" && step !== "complete" && (
            <button
              type="button"
              onClick={() => {
                setStep(step === "password" ? "code" : "email");
                setErrorMessage("");
                setSuccessMessage("");
              }}
              className="mt-5 min-h-11 w-full text-sm font-medium text-neutral-600 hover:text-black"
            >
              Back
            </button>
          )}

          <p className="mt-6 text-center text-sm text-neutral-500">
            Remembered your password?{" "}
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center font-semibold text-black hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
