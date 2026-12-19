import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col items-center justify-center px-6 text-center">
      <span className="mb-3 font-mono text-xs font-medium tracking-widest text-[var(--ink-subtle)]">
        ERROR 404
      </span>
      <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--ink-muted)]">
        That material link may have been renamed or removed. Head back to browse all four subjects.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--ink)] shadow-xs transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        <span>Back to Study Vault</span>
      </Link>
    </div>
  );
}
