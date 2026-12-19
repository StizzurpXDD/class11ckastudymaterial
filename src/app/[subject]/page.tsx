import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SubjectBrowser } from "@/components/subject-browser";
import { SubjectIcon } from "@/components/subject-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { getMaterialsBySubject } from "@/lib/materials";
import { isSubjectId, SUBJECT_MAP, SUBJECTS } from "@/lib/subjects";

export const dynamicParams = false;

export function generateStaticParams() {
  return SUBJECTS.map((subject) => ({ subject: subject.id }));
}

interface SubjectPageProps {
  params: Promise<{ subject: string }>;
}

export async function generateMetadata({ params }: SubjectPageProps): Promise<Metadata> {
  const { subject: rawSubject } = await params;
  if (!isSubjectId(rawSubject)) {
    return { title: "Not Found" };
  }
  const subject = SUBJECT_MAP[rawSubject];
  return {
    title: subject.name,
    description: subject.description,
    openGraph: {
      title: `${subject.name} · Study Vault`,
      description: subject.description,
      type: "website",
    },
  };
}

export default async function SubjectPage({ params }: SubjectPageProps) {
  const { subject: rawSubject } = await params;
  if (!isSubjectId(rawSubject)) {
    notFound();
  }

  const subject = SUBJECT_MAP[rawSubject];
  const items = getMaterialsBySubject(subject.id);
  const countLabel = items.length === 1 ? "1 file" : `${items.length} files`;

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col px-5 py-6 sm:px-8 sm:py-8">
      {/* Top navigation bar (instant paint) */}
      <header className="mb-8 flex items-center justify-between gap-3 sm:mb-10">
        <Link
          href="/"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--ink-muted)] shadow-xs transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          <span>Subjects</span>
        </Link>

        {/* Quick subject switcher pills (desktop) */}
        <nav
          aria-label="Switch subject"
          className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 shadow-xs sm:flex"
        >
          {SUBJECTS.map((tab) => {
            const active = tab.id === subject.id;
            return (
              <Link
                key={tab.id}
                href={`/${tab.id}`}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
                  active
                    ? tab.badgeClass
                    : "text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                }`}
              >
                {tab.name}
              </Link>
            );
          })}
        </nav>

        <ThemeToggle />
      </header>

      {/* Mobile horizontal subject switcher */}
      <nav
        aria-label="Switch subject"
        className="-mx-5 mb-7 flex gap-2 overflow-x-auto px-5 pb-1 sm:hidden"
      >
        {SUBJECTS.map((tab) => {
          const active = tab.id === subject.id;
          return (
            <Link
              key={tab.id}
              href={`/${tab.id}`}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? `border-transparent ${tab.badgeClass}`
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]"
              }`}
            >
              {tab.name}
            </Link>
          );
        })}
      </nav>

      {/* Subject heading */}
      <main className="flex-1">
        <section className="mb-8 flex flex-col gap-4 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl ${subject.softBgClass} ${subject.accentTextClass}`}
            >
              <SubjectIcon subject={subject.id} className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-[2.2rem]">
                  {subject.name}
                </h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                    items.length > 0
                      ? subject.badgeClass
                      : "bg-[var(--surface-subtle)] text-[var(--ink-subtle)]"
                  }`}
                >
                  {countLabel}
                </span>
              </div>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-[15px]">
                {subject.description}
              </p>
            </div>
          </div>
        </section>

        <SubjectBrowser subject={subject} items={items} />
      </main>

      <footer className="mt-12 pt-4 text-center text-xs text-[var(--ink-subtle)]">
        Clicking any file opens the original standalone page directly.
      </footer>
    </div>
  );
}
