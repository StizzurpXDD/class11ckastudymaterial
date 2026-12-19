import manifestData from "@/data/materials.json";
import type { SubjectId } from "./subjects";

export interface MaterialItem {
  slug: string;
  name: string;
  filename: string;
  folder: string | null;
  url: string;
  sizeBytes: number;
  updatedAt: string;
  htmlTitle: string | null;
  description: string | null;
}

export interface MaterialsManifest {
  totalCount: number;
  subjects: Record<SubjectId, MaterialItem[]>;
}

const manifest = manifestData as MaterialsManifest;

export function getMaterialsManifest(): MaterialsManifest {
  return manifest;
}

export function getMaterialsBySubject(subject: SubjectId): MaterialItem[] {
  return manifest.subjects[subject] ?? [];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
