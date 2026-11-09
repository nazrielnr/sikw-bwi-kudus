import type { ReactNode } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface SummaryCardProps {
  title: string
  value: string
  description?: string
  icon?: ReactNode
  trend?: "up" | "down" | "neutral"
  className?: string
  loading?: boolean
  /** Visual tone of the icon chip. */
  tone?: "primary" | "gold" | "sky" | "violet"
}

const TONES = {
  primary: "bg-primary/10 text-primary",
  gold: "bg-gold/20 text-[oklch(0.5_0.1_80)] dark:text-gold",
  sky: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  violet: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
}

export function SummaryCard({
  title,
  value,
  description,
  icon,
  trend = "neutral",
  className,
  loading = false,
  tone = "primary",
}: SummaryCardProps) {
  const trendColor =
    trend === "up"
      ? "text-emerald-600 dark:text-emerald-400"
      : trend === "down"
        ? "text-red-600 dark:text-red-400"
        : "text-muted-foreground"

  return (
    <Card className={cn("@container/card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg", className)}>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-medium tracking-wide text-muted-foreground">{title}</span>
          {icon ? (
            <div className={cn("flex size-9 items-center justify-center rounded-xl", TONES[tone])}>
              {icon}
            </div>
          ) : null}
        </div>
        <div className="text-2xl font-semibold tracking-tight tabular-nums @[220px]/card:text-[1.7rem]">
          {loading ? <Skeleton className="h-8 w-36" /> : value}
        </div>
        {description ? <p className={cn("text-xs", trendColor)}>{description}</p> : null}
      </CardContent>
    </Card>
  )
}
