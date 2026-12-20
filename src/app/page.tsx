import { ArrowUpRight, Layers } from "lucide-react";
import { Instrument_Serif } from "next/font/google";
import Link from "next/link";
import { SubjectIcon } from "@/components/subject-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { getMaterialsManifest } from "@/lib/materials";
import { SUBJECTS } from "@/lib/subjects";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
  variable: "--font-instrument-serif",
  preload: true,
});

export default function HomePage() {
  const manifest = getMaterialsManifest();
  const totalLabel =
    manifest.totalCount === 1 ? "1 material" : `${manifest.totalCount} materials`;

  return (
    <div
      className={`${instrumentSerif.variable} mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col px-5 py-6 sm:px-8 sm:py-8`}
    >
      {/* Minimal header (paints immediately at frame 0) */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
          <Link
            href="/"
            className="group inline-flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-xs transition-transform duration-150 group-hover:scale-105">
              <Layers className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-[var(--ink)]">
              Study Vault
            </span>
          </Link>

          <span
            aria-label="Credits: Ruhaan Aditya"
            className="inline-flex h-8 shrink-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] pl-1.5 pr-3 text-[12.5px] font-medium text-[var(--ink-muted)] shadow-xs"
          >
            <img
              src="/ruhaan-avatar.png"
              alt="Ruhaan Aditya"
              width={20}
              height={20}
              className="h-5 w-5 rounded-[6px] object-cover"
              decoding="async"
            />
            <span className="whitespace-nowrap">Ruhaan Aditya</span>
          </span>
        </div>

        <ThemeToggle />
      </header>

      {/* Main centered editorial hero + 4 fast staggered subject tiles */}
      <main className="my-auto flex flex-col justify-center py-12 sm:py-16">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>4 subjects</span>
            <span className="text-[var(--ink-subtle)]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[11px]">{totalLabel}</span>
          </div>

          <h1 className="text-balance text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--ink)] sm:text-[3.25rem]">
            Study materials,
            <br />
            <span className="font-serif text-[2.6rem] font-normal italic leading-[1.02] tracking-[-0.015em] text-[var(--ink-muted)] sm:text-[3.8rem]">
              ready to open anywhere.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-pretty text-[15px] leading-relaxed text-[var(--ink-muted)] sm:text-base">
            Pick a subject to open standalone notes directly or copy a clean link to share with
            friends.
          </p>
        </div>

        {/* 4 subject tiles rising sequentially (0ms -> 135ms stagger, 300ms each = 435ms total) */}
        <section aria-label="Subjects" className="mx-auto w-full max-w-3xl">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {SUBJECTS.map((subject, index) => {
              const count = manifest.subjects[subject.id]?.length ?? 0;
              const countText =
                count === 0 ? "Empty" : count === 1 ? "1 file" : `${count} files`;

              return (
                <Link
                  key={subject.id}
                  href={`/${subject.id}`}
                  style={{ animationDelay: `${index * 45}ms` }}
                  className={`animate-tile-enter vault-card vault-card-hover group relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-2xl p-6 focus-visible:outline-none focus-visible:ring-2 sm:min-h-[188px] sm:rounded-3xl sm:p-7 ${subject.accentBorderClass} ${subject.ringClass}`}
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${subject.hoverGlowClass}`}
                    aria-hidden="true"
                  />

                  <div className="relative flex items-start justify-between gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${subject.softBgClass} ${subject.accentTextClass}`}
                    >
                      <SubjectIcon subject={subject.id} className="h-[22px] w-[22px]" />
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-medium ${
                          count > 0
                            ? subject.badgeClass
                            : "bg-[var(--surface-subtle)] text-[var(--ink-subtle)]"
                        }`}
                      >
                        {countText}
                      </span>
                    </div>
                  </div>

                  <div className="relative mt-8 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-mono text-[11px] text-[var(--ink-subtle)]">
                          {subject.indexLabel}
                        </span>
                        <h2 className="text-[1.35rem] font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-[1.45rem]">
                          {subject.name}
                        </h2>
                      </div>
                      <p className="truncate text-[13.5px] text-[var(--ink-muted)]">
                        {subject.tagline}
                      </p>
                    </div>

                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[var(--border-strong)] group-hover:text-[var(--ink)]">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="pt-4 text-center text-xs text-[var(--ink-subtle)]">
        Direct, full-page notes built for fast reading on mobile and desktop.
      </footer>
    </div>
  );
}
