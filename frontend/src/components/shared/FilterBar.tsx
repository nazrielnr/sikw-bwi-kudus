import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/**
 * Bar filter seragam: wadah abu lembut berisi kontrol berbentuk pil putih ber-border tipis.
 * Selector, tombol tanggal, dan input di dalamnya otomatis mengikuti gaya yang sama.
 */
export function FilterBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex w-full flex-wrap items-center gap-1.5 rounded-xl border bg-muted/40 p-1.5 sm:w-auto print:hidden",
        "[&_[data-slot=select-trigger]]:!h-9 [&_[data-slot=select-trigger]]:rounded-lg [&_[data-slot=select-trigger]]:border-border [&_[data-slot=select-trigger]]:bg-card [&_[data-slot=select-trigger]]:shadow-xs",
        className,
      )}
    >
      {children}
    </div>
  )
}
