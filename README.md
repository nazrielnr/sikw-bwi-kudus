# SIKW-BWI Kudus

**Sistem Informasi Keuangan Wakaf BWI Kabupaten Kudus** — aplikasi pencatatan dan pelaporan keuangan wakaf
(transaksi, aset wakaf, akuntansi double-entry, laporan, audit log) dengan alur peran
admin / bendahara / pengelola aset / pemeriksa / pimpinan.

Repositori ini berisi tiga sub-proyek:

| Folder      | Isi                                                              | Stack                                                          |
| ----------- | ---------------------------------------------------------------- | -------------------------------------------------------------- |
| `backend/`  | REST API + logika akuntansi                                      | Hono, Cloudflare Workers, D1 (SQLite), R2, Zod, Vitest         |
| `frontend/` | SPA antarmuka                                                    | Vite, React 19, TypeScript, Tailwind CSS 4, TanStack Query     |
| `video/`    | Video tutorial (±9 menit) untuk pengguna                         | Remotion, Three.js, Playwright                                  |

## Quick start

Prasyarat: Node.js 20+, npm. Untuk backend: akun Cloudflare (hanya jika deploy) — `wrangler` berjalan lokal.

### 1. Backend

```bash
cd backend
npm install
echo "SESSION_SECRET=$(openssl rand -hex 32)" > .dev.vars   # secret JWT lokal
npm run db:migrate      # buat skema D1 lokal
npm run db:seed         # data contoh (5 user, 39 akun, 11 transaksi, 26 jurnal, 5 aset)
npm run dev             # http://localhost:8787
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev             # http://localhost:5173, /api di-proxy ke :8787
```

Login dengan akun seed, contoh `admin@bwi-kudus.id` / `Password123!` (tabel lengkap di
[`backend/README.md`](backend/README.md#akun-seed-password-password123)).

### 3. Video tutorial (opsional)

```bash
cd video
npm install
npm run dev             # Remotion Studio
npm run render          # render ke out/tutorial.mp4
```

Aset media hasil generate (`public/audio`, `public/clips`, `out/`, `record/`) tidak di-commit —
dibuat ulang lewat skrip di `video/scripts` dan `video/record`.

## Struktur

```
sonson/
├── backend/
│   ├── migrations/       # skema D1 (20 tabel + indeks)
│   ├── db/seed.sql       # seed hasil generate
│   ├── scripts/          # generator seed
│   ├── src/
│   │   ├── routes/       # auth, users, wakif, transactions, assets, accounting, reports, dashboard, audit-logs
│   │   ├── repositories/ # wrapper D1 per entitas
│   │   ├── accounting/   # engine jurnal, posting atomic + idempotent + reversal, ledger, trial balance
│   │   ├── validators/   # skema Zod
│   │   └── utils/        # jwt (HS256 via WebCrypto), password (PBKDF2-SHA256)
│   └── test/             # Vitest
├── frontend/src/
│   ├── auth/             # AuthProvider, bootstrap sesi
│   ├── components/       # layout, ui
│   ├── pages/            # halaman per role
│   ├── services/         # pemanggilan API per domain
│   └── lib/              # api client, utils
└── video/
    ├── src/              # komposisi Remotion (scenes, components, theme)
    ├── scripts/          # TTS, SFX, mixing audio, stills
    └── record/           # perekaman UI via Playwright
```

## Perintah berguna

| Perintah                 | Di folder   | Fungsi                                    |
| ------------------------ | ----------- | ----------------------------------------- |
| `npm run typecheck`      | `backend/`  | `tsc --noEmit`                            |
| `npm test`               | `backend/`  | Vitest (engine jurnal, posting, jwt)      |
| `npm run deploy`         | `backend/`  | `wrangler deploy`                         |
| `npm run build`          | `frontend/` | build produksi (`tsc -b && vite build`)   |
| `npm run lint`           | `frontend/` | oxlint                                    |

## Dokumentasi

- Arsitektur, skema, alur verifikasi backend: [`backend/README.md`](backend/README.md)
- Halaman, komponen, dan autentikasi frontend: [`frontend/README.md`](frontend/README.md)
- Spesifikasi visual/narasi video: [`video/SPEC.md`](video/SPEC.md)