import React from "react";

export default function LoadingScreen() {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-300 border-t-black" />
    </div>
  );
}