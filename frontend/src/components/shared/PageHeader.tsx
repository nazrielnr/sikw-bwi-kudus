import type { ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { useInRouteModal } from "@/components/layout/modal-context"
import { ArrowLeftIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PrintButton } from "@/components/shared/PrintButton"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
  backHref?: string
  className?: string
  /** Show the "Cetak / PDF" button (default true). */
  printable?: boolean
}

export function PageHeader({ title, description, actions, backHref, className, printable = true }: PageHeaderProps) {
  const navigate = useNavigate()
  const inModal = useInRouteModal()
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4 pb-1 print:block", inModal && "pr-10", className)}>
      <div className="flex items-start gap-2 print:block">
        {backHref && !inModal ? (
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Kembali"
            onClick={() => navigate(backHref)}
          >
            <ArrowLeftIcon />
          </Button>
        ) : null}
        <div className="flex flex-col gap-2 print:gap-0">
          <h1 className={cn("font-heading text-[1.65rem] leading-tight font-semibold tracking-[-0.025em] text-foreground", inModal ? "md:text-3xl" : "md:text-4xl")}>
            {title}
          </h1>
          {description ? (
            <p className="max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>
      {actions || printable ? (
        <div className="flex w-full items-center gap-2 sm:w-auto">
          {actions ? <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:flex-none print:hidden [&>button]:h-10 [&>button]:flex-1 [&>button]:rounded-xl [&>button]:px-4 [&>button]:text-sm sm:[&>button]:flex-none">{actions}</div> : null}
          {printable ? <PrintButton /> : null}
        </div>
      ) : null}
    </div>
  )
}
