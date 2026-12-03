import { COMPANY } from "../config/company";
import { cn } from "../lib/utils";

/** Mark: a curtain-wall bay (mullion + transom grid) in a navy tile. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8 shrink-0", className)} aria-hidden>
      <rect width="32" height="32" rx="5" fill="#0F172A" />
      <path d="M7 7h18v18H7z M16 7v18 M7 14h9 M16 19h9" fill="none" stroke="#38BDF8" strokeWidth="1.6" />
      <path d="M9 9l5 3" stroke="#E0F2FE" strokeWidth="1" opacity=".6" />
    </svg>
  );
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-none">
        <span className={cn("block font-display text-[15px] font-extrabold tracking-[0.02em]", inverted ? "text-white" : "text-ink")}>
          {COMPANY.short}
        </span>
        <span className={cn("mt-0.5 block font-mono text-[9.5px] font-medium tracking-[0.22em]", inverted ? "text-sky-300" : "text-glaze")}>LLP · MUMBAI</span>
      </span>
    </span>
  );
}
