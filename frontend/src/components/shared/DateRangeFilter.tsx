import { XIcon } from "lucide-react"
import { DatePickerField } from "@/components/shared/DatePickerField"
import { FilterBar } from "@/components/shared/FilterBar"
import { Button } from "@/components/ui/button"

/** "Dari / Sampai" filter in a unified filter bar, with a reset button once a date is set. */
export function DateRangeFilter({
  from,
  to,
  onFromChange,
  onToChange,
}: {
  from: string | undefined
  to: string | undefined
  onFromChange: (v: string | undefined) => void
  onToChange: (v: string | undefined) => void
}) {
  return (
    <FilterBar className="sm:flex-nowrap">
      <DatePickerField className="min-w-0 flex-1 sm:w-48 sm:flex-none" inlineLabel="Dari" placeholder="Semua" value={from} onChange={onFromChange} />
      <DatePickerField className="min-w-0 flex-1 sm:w-48 sm:flex-none" inlineLabel="Sampai" placeholder="Semua" value={to} onChange={onToChange} />
      {from || to ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Hapus filter tanggal"
          title="Hapus filter tanggal"
          onClick={() => {
            onFromChange(undefined)
            onToChange(undefined)
          }}
        >
          <XIcon />
        </Button>
      ) : null}
    </FilterBar>
  )
}
