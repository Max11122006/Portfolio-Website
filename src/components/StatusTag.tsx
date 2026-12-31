import type { Project } from "@/data/projects";

const DOT = { live: "bg-[#2e9e57]", progress: "bg-[#d98a00]", result: "bg-accent" } as const;

export default function StatusTag({ status, className = "" }: { status: NonNullable<Project["status"]>; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border border-black/10 bg-white px-2 py-1 text-xs font-semibold text-foreground ${className}`}
    >
      <span aria-hidden="true" className={`size-2 rounded-full ${DOT[status.tone]}`} />
      {status.label}
    </span>
  );
}
