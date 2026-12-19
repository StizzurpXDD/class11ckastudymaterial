"use client";

import {
  ArrowUpRight,
  Check,
  FileCode2,
  Folder,
  Link2,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatBytes, formatShortDate, type MaterialItem } from "@/lib/materials";
import type { SubjectConfig } from "@/lib/subjects";

type SortMode = "newest" | "name" | "size";

interface SubjectBrowserProps {
  subject: SubjectConfig;
  items: MaterialItem[];
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback for older webviews or HTTP origins.
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function SubjectBrowser({ subject, items }: SubjectBrowserProps) {
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) {
        return;
      }
      event.preventDefault();
      searchRef.current?.focus();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  // Precompute lowercase search text & timestamp once per items array
  const indexedItems = useMemo(
    () =>
      items.map((item) => ({
        item,
        timestamp: Date.parse(item.updatedAt) || 0,
        searchText: [
          item.name,
          item.filename,
          item.folder ?? "",
          item.htmlTitle ?? "",
          item.description ?? "",
        ]
          .join(" ")
          .toLowerCase(),
      })),
    [items],
  );

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const matched = normalized
      ? indexedItems.filter((entry) => entry.searchText.includes(normalized))
      : indexedItems;

    return [...matched]
      .sort((a, b) => {
        if (sortMode === "name") {
          return a.item.name.localeCompare(b.item.name, undefined, {
            numeric: true,
            sensitivity: "base",
          });
        }
        if (sortMode === "size") {
          return b.item.sizeBytes - a.item.sizeBytes;
        }
        if (b.timestamp !== a.timestamp) {
          return b.timestamp - a.timestamp;
        }
        return a.item.name.localeCompare(b.item.name, undefined, {
          numeric: true,
          sensitivity: "base",
        });
      })
      .map((entry) => entry.item);
  }, [indexedItems, query, sortMode]);

  async function handleCopyLink(item: MaterialItem) {
    const absoluteUrl = `${window.location.origin}${item.url}`;
    const copied = await copyTextToClipboard(absoluteUrl);
    if (!copied) {
      setCopyStatus(`Could not copy link for ${item.name}.`);
      return;
    }

    setCopiedSlug(item.slug);
    setCopyStatus(`Copied direct link for ${item.name}.`);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopiedSlug((prev) => (prev === item.slug ? null : prev));
    }, 1800);
  }

  if (items.length === 0) {
    return (
      <div className="vault-card flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
        <div
          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${subject.softBgClass} ${subject.accentTextClass}`}
        >
          <Folder className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
          No {subject.name} materials yet
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--ink-muted)]">
          Add any single-file <code className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-xs text-[var(--ink)]">.html</code> file to{" "}
          <code className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-xs text-[var(--ink)]">
            {subject.folderPath}/
          </code>{" "}
          in GitHub and it will appear here automatically after redeploy.
        </p>
      </div>
    );
  }

  const sortOptions: { value: SortMode; label: string }[] = [
    { value: "newest", label: "Newest" },
    { value: "name", label: "A–Z" },
    { value: "size", label: "Size" },
  ];

  return (
    <div>
      {/* Visually hidden live region for copy announcements */}
      <span className="sr-only" role="status" aria-live="polite">
        {copyStatus}
      </span>

      {/* Search + Sort Toolbar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-subtle)]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${subject.name} files...`}
            aria-label={`Search ${subject.name} files`}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-10 text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] shadow-xs transition-colors focus:border-[var(--border-strong)] focus:outline-none focus:ring-2 focus:ring-blue-500/25"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                searchRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[var(--ink-subtle)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2.2} />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-subtle)] sm:inline-block"
            >
              /
            </kbd>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          {query.trim() && (
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              {filteredItems.length} of {items.length}
            </span>
          )}

          <div
            role="group"
            aria-label="Sort materials"
            className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 shadow-xs"
          >
            {sortOptions.map((option) => {
              const active = sortMode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSortMode(option.value)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[var(--surface-subtle)] text-[var(--ink)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results list */}
      {filteredItems.length === 0 ? (
        <div className="vault-card flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center">
          <p className="text-sm font-medium text-[var(--ink)]">
            No files match &ldquo;{query.trim()}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              searchRef.current?.focus();
            }}
            className="mt-3 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)]"
          >
            Clear search
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {filteredItems.map((item, index) => {
            const isCopied = copiedSlug === item.slug;
            const dateText = formatShortDate(item.updatedAt);
            const subtitle = item.description ?? item.htmlTitle;

            return (
              <li
                key={item.slug}
                style={index < 6 ? { animationDelay: `${index * 25}ms` } : undefined}
                className={`${index < 6 ? "animate-tile-enter " : ""}vault-card group relative flex flex-col overflow-hidden rounded-2xl transition-[border-color,box-shadow] duration-150 hover:border-[var(--border-strong)] sm:flex-row sm:items-stretch ${subject.accentBorderClass}`}
              >
                {/* Plain <a> so clicking performs a full native load of the standalone .html file — zero overlays */}
                <a
                  href={item.url}
                  className={`flex min-w-0 flex-1 items-start gap-3.5 p-4 transition-colors hover:bg-[var(--surface-subtle)]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset sm:items-center sm:gap-4 sm:p-5 ${subject.ringClass}`}
                >
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 sm:mt-0 sm:h-11 sm:w-11 ${subject.softBgClass} ${subject.accentTextClass}`}
                  >
                    <FileCode2 className="h-[19px] w-[19px]" strokeWidth={1.85} aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-[15.5px] font-semibold tracking-[-0.015em] text-[var(--ink)] sm:text-base">
                        {item.name}
                      </span>
                      {item.folder && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                          <Folder className="h-3 w-3" strokeWidth={1.9} aria-hidden="true" />
                          {item.folder}
                        </span>
                      )}
                    </div>

                    {subtitle && (
                      <p className="mt-1 line-clamp-1 text-[13.5px] text-[var(--ink-muted)]">
                        {subtitle}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] text-[var(--ink-subtle)]">
                      <span>{formatBytes(item.sizeBytes)}</span>
                      {dateText && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{dateText}</span>
                        </>
                      )}
                      <span className="hidden items-center gap-0.5 text-[var(--ink-muted)] sm:inline-flex">
                        <span aria-hidden="true" className="mr-1.5 text-[var(--ink-subtle)]">
                          ·
                        </span>
                        <span className="font-sans text-xs font-medium transition-colors group-hover:text-[var(--ink)]">
                          Open
                        </span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                </a>

                {/* Sibling Copy Link action — separate from <a> for clean accessibility & zero double navigation */}
                <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] px-4 py-2.5 sm:justify-end sm:border-l sm:border-t-0 sm:px-4 sm:py-0">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(item)}
                    aria-label={
                      isCopied ? `Link copied for ${item.name}` : `Copy link for ${item.name}`
                    }
                    className={`inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
                      isCopied
                        ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>Copy link</span>
                      </>
                    )}
                  </button>

                  <a
                    href={item.url}
                    className="inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--surface-subtle)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--border)] sm:hidden"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
