import { Atom, BookOpen, Dna, FlaskConical } from "lucide-react";
import type { SubjectId } from "@/lib/subjects";

interface SubjectIconProps {
  subject: SubjectId;
  className?: string;
  strokeWidth?: number;
}

export function SubjectIcon({
  subject,
  className = "h-5 w-5",
  strokeWidth = 1.85,
}: SubjectIconProps) {
  switch (subject) {
    case "physics":
      return <Atom className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "chemistry":
      return <FlaskConical className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "biology":
      return <Dna className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "english":
      return <BookOpen className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}
