import { Link, useNavigate, useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowLeftIcon,
  HistoryIcon,
  PencilIcon,
} from "lucide-react"
import { EntityDocuments } from "@/components/shared/DocumentDialogs"
import { DetailCard, DetailLayout, DetailProse, DetailRow, DetailRows, DetailSection } from "@/components/shared/DetailLayout"
import { AssetStatusBadge } from "@/components/shared/StatusBadge"
import { assetTypeLabel } from "@/pages/AssetListPage"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { useAuth } from "@/auth/auth-context"
import { assetsApi, normalizeList } from "@/services/api"
import { queryKeys } from "@/services/query-keys"
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format"
import type { AssetHistoryEntry } from "@/types"

function DocumentsTab({ assetId }: { assetId: string }) {
  return <EntityDocuments links={{ asset_id: Number(assetId) }} />
}

function HistoryTab({ assetId }: { assetId: string }) {
  const history = useQuery({
    queryKey: queryKeys.assetHistory(assetId),
    queryFn: () => assetsApi.history(assetId),
  })

  const items: AssetHistoryEntry[] = normalizeList(history.data)

  if (history.isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <Empty className="min-h-32 border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HistoryIcon />
          </EmptyMedia>
          <EmptyTitle>Belum ada riwayat</EmptyTitle>
          <EmptyDescription>Perubahan pada aset akan tercatat di sini.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ol className="flex flex-col gap-4">
      {items.map((h) => (
        <li key={h.id} className="flex gap-3">
          <div className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">{h.action ?? "Perubahan"}</span>
            {h.description ? (
              <span className="text-sm text-muted-foreground">{h.description}</span>
            ) : null}
            <span className="text-xs text-muted-foreground">
              {formatDateTime(h.created_at)}
              {h.performed_by_name ? ` — oleh ${h.performed_by_name}` : ""}
            </span>
          </div>
        </li>
      ))}
    </ol>
  )
}

export default function AssetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const canEdit = hasRole("admin", "pengelola_aset")

  const detail = useQuery({
    queryKey: queryKeys.asset(id ?? ""),
    queryFn: () => assetsApi.get(id ?? ""),
    enabled: id != null,
  })

  if (!id) return null

  if (detail.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (detail.isError) {
    return (
      <div className="flex flex-col gap-4">
        <Button variant="outline" size="sm" onClick={() => navigate("/assets")} className="w-fit">
          <ArrowLeftIcon data-icon="inline-start" />Kembali
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-sm text-destructive">
            Gagal memuat aset: {detail.error.message}
          </CardContent>
        </Card>
      </div>
    )
  }

  const a = detail.data!

  return (
    <DetailLayout
      eyebrow={`Aset Wakaf · ${assetTypeLabel(a.asset_type)}`}
      title={a.name}
      badge={<AssetStatusBadge status={a.status} />}
      highlight={{ label: "Nilai Perolehan", value: formatRupiah(a.acquisition_value ?? 0) }}
      meta={[
        ["Kode Aset", a.asset_code],
        ["Jenis", assetTypeLabel(a.asset_type)],
        ["Tanggal Perolehan", formatDate(a.acquisition_date)],
      ]}
      actions={
        <>
          {canEdit ? (
            <Button onClick={() => navigate(`/assets/${a.id}/edit`)}>
              <PencilIcon data-icon="inline-start" />Ubah Aset
            </Button>
          ) : null}
          <Button variant="outline" nativeButton={false} render={<Link to="/reports/waqf-assets" />}>
            Laporan Rincian Aset
          </Button>
        </>
      }
    >
      <DetailSection title="Informasi Aset" first>
        <DetailRows>
          <DetailRow label="Nomor Sertifikat" value={a.certificate_number ?? "-"} />
          <DetailRow label="Luas" value={a.area ? `${a.area.toLocaleString("id-ID")} m²` : "-"} />
          <DetailRow label="Lokasi" value={a.location ?? "-"} />
        </DetailRows>
      </DetailSection>

      {a.description ? (
        <DetailSection title="Deskripsi">
          <DetailProse>{a.description}</DetailProse>
        </DetailSection>
      ) : null}

      <DetailSection title="Dokumen & Riwayat" description="Dokumen pendukung dan riwayat perubahan aset">
        <DetailCard className="p-5">
          <Tabs defaultValue="documents">
            <TabsList>
              <TabsTrigger value="documents">Dokumen</TabsTrigger>
              <TabsTrigger value="history">Riwayat</TabsTrigger>
            </TabsList>
            <TabsContent value="documents" className="pt-4">
              <DocumentsTab assetId={a.id} />
            </TabsContent>
            <TabsContent value="history" className="pt-4">
              <HistoryTab assetId={a.id} />
            </TabsContent>
          </Tabs>
        </DetailCard>
      </DetailSection>
    </DetailLayout>
  )
}
