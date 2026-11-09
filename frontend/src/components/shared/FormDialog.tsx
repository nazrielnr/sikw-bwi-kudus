import type { ReactNode } from "react"
import { DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

/** Dialog form berukuran lebar untuk tata letak dua sisi (lihat DetailLayout). */
export function FormDialogContent({ title, children }: { title: string; children: ReactNode }) {
  return (
    <DialogContent className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto bg-background p-5 sm:max-w-3xl sm:p-7">
      <DialogTitle className="sr-only">{title}</DialogTitle>
      <DialogDescription className="sr-only">Formulir isian data</DialogDescription>
      {children}
    </DialogContent>
  )
}
