"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();

    if (!email.trim()) return;

    setSubscribed(true);
    setEmail("");

    setTimeout(() => setSubscribed(false), 3000);
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center gap-6 rounded-[28px] bg-black px-6 py-10 sm:flex-row sm:justify-between sm:px-12">
        <h2 className="max-w-sm text-center font-integral text-2xl font-bold leading-tight text-white sm:text-left sm:text-3xl">
          STAY UPTO DATE ABOUT OUR LATEST OFFERS
        </h2>

        <form
          onSubmit={handleSubscribe}
          className="flex w-full max-w-sm flex-col gap-3"
        >
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-3">
            <Mail className="h-4 w-4 text-neutral-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full bg-transparent text-sm outline-none placeholder:text-neutral-400"
            />
          </div>

          <button
            type="submit"
            className="min-h-12 rounded-full bg-white text-sm font-medium transition hover:bg-neutral-200"
          >
            {subscribed ? "Subscribed!" : "Subscribe to Newsletter"}
          </button>
        </form>
      </div>
    </section>
  );
}
