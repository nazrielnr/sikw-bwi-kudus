# SIKW-BWI Kudus — Frontend

Antarmuka SPA untuk **Sistem Informasi Keuangan Wakaf BWI Kabupaten Kudus**.

Dibangun dengan **Vite + React 19 + TypeScript (strict) + Tailwind CSS 4 + shadcn/ui (base-nova / Base UI)**, **TanStack Query**, **React Router**, **React Hook Form + Zod**, dan **Recharts**.

## Menjalankan

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Dev server mem-proxy `/api` ke backend di `http://localhost:8787` (lihat `vite.config.ts`).
Autentikasi memakai cookie `session` HttpOnly — fetch selalu `credentials: "include"`.

```bash
npm run build      # tsc -b && vite build (zero TS error)
npm run preview    # serve hasil build
```

## Akun demo (seed backend)

| Peran             | Email                    | Kata sandi    |
| ----------------- | ------------------------ | ------------- |
| Admin             | admin@bwi-kudus.id       | Password123!  |
| Bendahara         | bendahara@bwi-kudus.id   | Password123!  |
| Pengelola Aset    | pengelola@bwi-kudus.id   | Password123!  |
| Pemeriksa         | pemeriksa@bwi-kudus.id   | Password123!  |
| Pimpinan          | pimpinan@bwi-kudus.id    | Password123!  |

## Struktur

```
src/
├── App.tsx                  # Router + AuthBootstrap
├── auth/                    # AuthProvider, AuthBootstrap (session /auth/me)
├── components/
│   ├── layout/              # AppSidebar (role-filtered), Header (breadcrumb+user)
│   ├── routes/              # ProtectedRoute (role guard)
│   ├── shared/              # DataTable, TransactionForm, StatusBadge, SummaryCard,
│   │                        # PageHeader, Amount, DatePickerField
│   └── ui/                  # shadcn/ui components
├── lib/format.ts            # formatRupiah, tanggal, dsb. (id-ID)
├── pages/                   # Semua halaman (login, dashboard, transaksi, aset,
│   └── reports/             # akuntansi, laporan, audit, pengguna, pengaturan)
├── services/api.ts          # API client fetch + normalizer pagination
├── services/query-keys.ts   # TanStack Query keys
└── types/                   # Tipe kontrak API
```

## Fitur utama

- **Login / logout / ubah kata sandi** (cookie session HttpOnly).
- **Dashboard**: kartu ringkasan, grafik garis arus kas 12 bulan (Recharts), distribusi aset, transaksi terbaru; filter hari ini / bulan ini / tahun ini.
- **Wakif**: daftar + dialog tambah/edit + detail dengan riwayat transaksi.
- **Penerimaan / Pengeluaran**: daftar dengan filter status & kategori, form lengkap (RP, kategori, wakif, metode bayar, lampiran URL), simpan draft atau ajukan persetujuan.
- **Persetujuan**: setujui/tolak dengan catatan (pemeriksa).
- **Detail transaksi**: timeline status (draft → menunggu → disetujui → diposting), aksi ajukan/setujui/tolak/posting/jurnal balik sesuai peran.
- **Aset**: daftar + form + detail dengan unggah dokumen (multipart ke `/assets/:id/documents`) dan riwayat.
- **Akuntansi**: COA, Jurnal Umum + detail (posting), Buku Besar per akun dengan saldo berjalan, Neraca Saldo.
- **Laporan**: Posisi Keuangan, Rincian Aset Wakaf, Aktivitas, Arus Kas, CALK.
- **Audit trail** (paginated) dan **Pengguna** (khusus admin).
- Uang: integer rupiah dengan format `Intl.NumberFormat("id-ID")`; UI berbahasa Indonesia.

## Konvensi

- Semua uang dalam **integer rupiah** (tanpa desimal).
- Status badge: draft=slate, menunggu=amber, disetujui=hijau, ditolak=merah, diposting=navy, dibatalkan=red-outline.
- Form memakai `Field`/`FieldGroup` shadcn; empty state memakai komponen `Empty`.
