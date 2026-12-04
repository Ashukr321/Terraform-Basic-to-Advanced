import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <Logo className="mx-auto size-12" />
        <p className="mt-6 text-sm font-semibold tracking-widest text-accent uppercase">404</p>
        <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          This topic doesn&apos;t exist, or it has moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          Back to all topics
        </Link>
      </div>
    </main>
  );
}
