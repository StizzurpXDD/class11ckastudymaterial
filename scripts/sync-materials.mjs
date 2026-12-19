import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT_DIR = process.cwd();
const MATERIALS_DIR = path.join(ROOT_DIR, "materials");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const OUTPUT_MANIFEST = path.join(ROOT_DIR, "src", "data", "materials.json");

const SUBJECTS = ["physics", "chemistry", "biology", "english"];
const HTML_EXT_RE = /\.(html|htm)$/i;
const RESERVED_SLUGS = new Set(["index", "404", "500", "new", "admin"]);
const GENERIC_TITLES = new Set([
  "document",
  "untitled",
  "untitled document",
  "index",
  "html",
  "page",
  "new tab",
  "react app",
  "vite app",
  "vite + react",
  "vite + react + ts",
]);
const CLOUDFLARE_FILE_LIMIT_BYTES = 25 * 1024 * 1024;
const HEAD_READ_BYTES = 64 * 1024;

function decodeHtmlEntities(text) {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number.parseInt(code, 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const n = Number.parseInt(hex, 16);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : _;
    });
}

function readHeadChunk(filePath) {
  const fd = fs.openSync(filePath, "r");
  try {
    const buffer = Buffer.allocUnsafe(HEAD_READ_BYTES);
    const bytesRead = fs.readSync(fd, buffer, 0, HEAD_READ_BYTES, 0);
    return buffer.subarray(0, bytesRead).toString("utf8");
  } finally {
    fs.closeSync(fd);
  }
}

function extractHtmlMetadata(filePath, displayName) {
  let head = "";
  try {
    head = readHeadChunk(filePath).replace(/^\uFEFF/, "");
  } catch {
    return { htmlTitle: null, description: null };
  }

  let htmlTitle = null;
  const titleMatch = head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch?.[1]) {
    const cleaned = decodeHtmlEntities(titleMatch[1].replace(/<[^>]*>/g, ""))
      .replace(/\s+/g, " ")
      .trim();
    const lower = cleaned.toLowerCase();
    if (
      cleaned &&
      !GENERIC_TITLES.has(lower) &&
      lower !== displayName.toLowerCase()
    ) {
      htmlTitle = cleaned.length > 120 ? `${cleaned.slice(0, 117).trimEnd()}...` : cleaned;
    }
  }

  let description = null;
  const metaTags = head.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaTags) {
    const nameMatch = tag.match(/\b(?:name|property)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'>/]+))/i);
    const attrName = (nameMatch?.[1] ?? nameMatch?.[2] ?? nameMatch?.[3] ?? "").toLowerCase();
    if (attrName !== "description" && attrName !== "og:description") {
      continue;
    }
    const contentMatch = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>/]+))/i);
    const rawContent = contentMatch?.[1] ?? contentMatch?.[2] ?? contentMatch?.[3] ?? "";
    const cleaned = decodeHtmlEntities(rawContent).replace(/\s+/g, " ").trim();
    if (cleaned) {
      description =
        cleaned.length > 180 ? `${cleaned.slice(0, 177).trimEnd()}...` : cleaned;
      if (attrName === "description") {
        break;
      }
    }
  }

  return { htmlTitle, description };
}

function toDisplayName(filename) {
  const stem = filename.replace(HTML_EXT_RE, "").trim();
  const normalized = stem.includes(" ")
    ? stem.replace(/_+/g, " ")
    : stem.replace(/[_-]+/g, " ");
  return normalized.replace(/\s+/g, " ").trim() || stem;
}

function toSlug(rawInput, fallbackSeed) {
  const base = rawInput
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  let slug = base;
  if (!slug) {
    const hash = createHash("sha256").update(fallbackSeed).digest("hex").slice(0, 8);
    slug = `note-${hash}`;
  }

  if (slug.length > 80) {
    const cut = slug.slice(0, 80);
    const lastDash = cut.lastIndexOf("-");
    slug = (lastDash > 40 ? cut.slice(0, lastDash) : cut).replace(/-+$/g, "");
  }

  if (RESERVED_SLUGS.has(slug)) {
    slug = `${slug}-note`;
  }

  return slug;
}

function loadGitDates() {
  const dateMap = new Map();
  try {
    const output = execFileSync(
      "git",
      ["log", "--name-only", "--pretty=format:__DATE__:%cI", "--", "materials"],
      {
        cwd: ROOT_DIR,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        maxBuffer: 16 * 1024 * 1024,
      },
    );
    let currentDate = null;
    for (const rawLine of output.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith("__DATE__:")) {
        currentDate = line.slice("__DATE__:".length).trim();
        continue;
      }
      if (currentDate && !dateMap.has(line)) {
        dateMap.set(line.replace(/\\/g, "/"), currentDate);
      }
    }
  } catch {
    // Git not initialized or unavailable — gracefully fall back to file mtime.
  }
  return dateMap;
}

function walkHtmlFiles(dirPath, rootSubjectDir) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(fullPath, rootSubjectDir));
    } else if (entry.isFile() && HTML_EXT_RE.test(entry.name)) {
      const relFromSubject = path.relative(rootSubjectDir, fullPath).replace(/\\/g, "/");
      results.push({ fullPath, filename: entry.name, relFromSubject });
    }
  }

  return results;
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function main() {
  ensureDir(MATERIALS_DIR);
  ensureDir(PUBLIC_DIR);
  ensureDir(path.dirname(OUTPUT_MANIFEST));

  const gitDates = loadGitDates();
  const subjectsData = {};
  let totalCount = 0;
  const warnings = [];

  for (const subject of SUBJECTS) {
    const subjectSrcDir = path.join(MATERIALS_DIR, subject);
    const subjectOutDir = path.join(PUBLIC_DIR, subject);

    ensureDir(subjectSrcDir);
    ensureDir(subjectOutDir);

    const existingOutFiles = new Set(
      fs
        .readdirSync(subjectOutDir, { withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name),
    );
    const keepOutFiles = new Set();

    const files = walkHtmlFiles(subjectSrcDir, subjectSrcDir).sort((a, b) =>
      a.relFromSubject.localeCompare(b.relFromSubject, undefined, {
        numeric: true,
        sensitivity: "base",
      }),
    );

    const usedSlugs = new Set();
    const items = [];

    for (const file of files) {
      const relDir = path.posix.dirname(file.relFromSubject);
      const folder = relDir === "." ? null : relDir;
      const slugSource = file.relFromSubject.replace(HTML_EXT_RE, "");
      const baseSlug = toSlug(slugSource, `${subject}/${file.relFromSubject}`);

      let slug = baseSlug;
      let suffix = 2;
      while (usedSlugs.has(slug)) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }
      usedSlugs.add(slug);

      const outFilename = `${slug}.html`;
      keepOutFiles.add(outFilename);
      const destPath = path.join(subjectOutDir, outFilename);
      const stat = fs.statSync(file.fullPath);

      // Incremental copy: only overwrite when missing or size/mtime changed
      let needsCopy = true;
      if (fs.existsSync(destPath)) {
        const destStat = fs.statSync(destPath);
        if (destStat.size === stat.size && destStat.mtimeMs >= stat.mtimeMs) {
          needsCopy = false;
        }
      }
      if (needsCopy) {
        fs.copyFileSync(file.fullPath, destPath);
      }
      if (stat.size > CLOUDFLARE_FILE_LIMIT_BYTES) {
        const sizeMb = (stat.size / (1024 * 1024)).toFixed(1);
        warnings.push(
          `materials/${subject}/${file.relFromSubject} is ${sizeMb} MiB (exceeds Cloudflare Pages' 25 MiB per-file limit).`,
        );
      }

      const repoRelPath = `materials/${subject}/${file.relFromSubject}`;
      const updatedAt = gitDates.get(repoRelPath) ?? stat.mtime.toISOString();
      const name = toDisplayName(file.filename);
      const { htmlTitle, description } = extractHtmlMetadata(file.fullPath, name);

      items.push({
        slug,
        name,
        filename: file.filename,
        folder,
        url: `/${subject}/${slug}`,
        sizeBytes: stat.size,
        updatedAt,
        htmlTitle,
        description,
      });
    }

    // Remove stale files that were deleted or renamed from materials/<subject>/
    for (const oldFile of existingOutFiles) {
      if (!keepOutFiles.has(oldFile)) {
        fs.rmSync(path.join(subjectOutDir, oldFile), { force: true });
      }
    }

    subjectsData[subject] = items;
    totalCount += items.length;
  }

  const nextPayload = {
    totalCount,
    subjects: subjectsData,
  };
  const nextSerialized = `${JSON.stringify(nextPayload, null, 2)}\n`;
  const existingSerialized = fs.existsSync(OUTPUT_MANIFEST)
    ? fs.readFileSync(OUTPUT_MANIFEST, "utf8")
    : "";

  if (existingSerialized !== nextSerialized) {
    fs.writeFileSync(OUTPUT_MANIFEST, nextSerialized, "utf8");
  }

  const summary = SUBJECTS.map((s) => `${s}: ${subjectsData[s].length}`).join(" · ");
  const didUpdateManifest = existingSerialized !== nextSerialized;
  console.log(
    `[sync-materials] ${didUpdateManifest ? "Updated" : "Up to date"} — ${totalCount} file(s) (${summary})`,
  );
  for (const warning of warnings) {
    console.warn(`[sync-materials] WARNING: ${warning}`);
  }
}

main();
