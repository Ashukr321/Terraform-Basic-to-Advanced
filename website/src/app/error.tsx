"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <Logo className="mx-auto size-12" />
        <p className="mt-6 text-sm font-semibold tracking-widest text-red-600 uppercase dark:text-red-400">
          Error
        </p>
        <h1 className="mt-2 text-2xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          Try again, or go back to the home page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
