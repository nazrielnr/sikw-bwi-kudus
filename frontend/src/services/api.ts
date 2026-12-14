import type {
  Account,
  ActivitiesReport,
  ApiError,
  Asset,
  AssetDistributionItem,
  AssetDocument,
  AssetHistoryEntry,
  ArchiveDocument,
  AuditLog,
  AuditSummary,
  CalkNote,
  DocumentSummary,
  NotesSummary,
  CashFlowPoint,
  CashFlowReport,
  DashboardSummary,
  FinancialPositionReport,
  Journal,
  JournalListParams,
  LedgerEntry,
  NewTransaction,
  Paginated,
  Transaction,
  TransactionCategory,
  TransactionListParams,
  TrialBalanceRow,
  User,
  Wakif,
  WaqfAssetsReport,
  WorksheetReport,
  ManagedAssetsReport,
} from "@/types"

const BASE = "/api/v1"

export class ApiClientError extends Error {
  code: string
  status: number

  constructor(error: ApiError, status: number) {
    super(error.message)
    this.code = error.code
    this.status = status
    this.name = "ApiClientError"
  }
}

type QueryParams = Record<string, string | number | boolean | undefined | null>

function buildUrl(path: string, params?: QueryParams): string {
  const url = new URL(`${BASE}${path}`, window.location.origin)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value))
      }
    }
  }
  return url.toString()
}

interface Envelope<T> {
  success?: boolean
  data?: T
  error?: ApiError
}

async function request<T>(path: string, init?: RequestInit, params?: QueryParams): Promise<T> {
  const isForm = init?.body instanceof FormData
  const res = await fetch(buildUrl(path, params), {
    credentials: "include",
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      ...(init?.body !== undefined && !isForm
        ? { "Content-Type": "application/json" }
        : {}),
    },
  })

  let json: unknown = null
  try {
    json = await res.json()
  } catch {
    json = null
  }

  if (json === null) {
    if (!res.ok) {
      throw new ApiClientError(
        { code: "network_error", message: `Permintaan gagal (${res.status})` },
        res.status,
      )
    }
    return undefined as T
  }

  if (typeof json === "object" && json !== null && "success" in json) {
    const body = json as Envelope<T>
    if (body.success === false && body.error) {
      throw new ApiClientError(body.error, res.status)
    }
    if (!res.ok) {
      throw new ApiClientError(
        body.error ?? { code: "unknown_error", message: `Permintaan gagal (${res.status})` },
        res.status,
      )
    }
    return body.data as T
  }

  // Tolerant backends may return raw payloads without the envelope.
  if (!res.ok) {
    throw new ApiClientError(
      { code: "unknown_error", message: `Permintaan gagal (${res.status})` },
      res.status,
    )
  }
  return json as T
}

function get<T>(path: string, params?: QueryParams): Promise<T> {
  return request<T>(path, { method: "GET" }, params)
}

function post<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method: "POST",
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  })
}

function put<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: "PUT", body: JSON.stringify(body) })
}

function patch<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: "PATCH", body: JSON.stringify(body) })
}

// ---------- Auth ----------
export const authApi = {
  login: (email: string, password: string) =>
    post<User>("/auth/login", { email, password }),
  me: () => get<User>("/auth/me"),
  logout: () => post<void>("/auth/logout"),
  changePassword: (oldPassword: string, newPassword: string) =>
    post<void>("/auth/change-password", {
      current_password: oldPassword,
      new_password: newPassword,
      confirm_password: newPassword,
    }),
}

// ---------- Wakif ----------
export const wakifApi = {
  list: (params?: { q?: string; page?: number; limit?: number }) =>
    get<Paginated<Wakif>>("/wakif", params),
  get: (id: string) => get<Wakif>(`/wakif/${id}`),
  create: (data: Partial<Wakif>) => post<Wakif>("/wakif", data),
  update: (id: string, data: Partial<Wakif>) => put<Wakif>(`/wakif/${id}`, data),
  transactions: async (id: string, params?: TransactionListParams) =>
    mapTxPage(await get<Paginated<Transaction>>(`/wakif/${id}/transactions`, params as QueryParams)),
}

// Backend mengirim nama relasi datar (category_name, wakif_name); UI membaca objek `category` dan `wakif`.
function withRelations(t: Transaction): Transaction {
  const raw = t as Transaction & { category_name?: string | null; wakif_name?: string | null }
  return {
    ...t,
    category: t.category ?? (raw.category_name ? ({ id: t.category_id, name: raw.category_name } as never) : null),
    wakif: t.wakif ?? (raw.wakif_name && t.wakif_id ? ({ id: t.wakif_id, name: raw.wakif_name } as never) : null),
  }
}
const mapTxPage = (p: Paginated<Transaction>): Paginated<Transaction> =>
  p && Array.isArray(p.items) ? { ...p, items: p.items.map(withRelations) } : p

// ---------- Transactions (JSON only; attachment is a URL string) ----------
export const transactionsApi = {
  list: async (params?: TransactionListParams) =>
    mapTxPage(await get<Paginated<Transaction>>("/transactions", params as QueryParams)),
  get: async (id: string) => withRelations(await get<Transaction>(`/transactions/${id}`)),
  create: (data: NewTransaction) => post<Transaction>("/transactions", data),
  update: (id: string, data: NewTransaction) => put<Transaction>(`/transactions/${id}`, data),
  submit: (id: string) => post<Transaction>(`/transactions/${id}/submit`),
  approve: (id: string, note?: string) =>
    post<Transaction>(`/transactions/${id}/approve`, note ? { note } : undefined),
  reject: (id: string, note: string) =>
    post<Transaction>(`/transactions/${id}/reject`, { reason: note }),
  post: (id: string) => post<Transaction>(`/transactions/${id}/post`),
  reverse: (id: string, note?: string) =>
    post<Transaction>(`/transactions/${id}/reverse`, note ? { note } : undefined),
}

// ---------- Categories ----------
function pickArray(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  if (typeof raw === "object" && raw !== null) {
    for (const key of ["items", "data", "categories", "rows"] as const) {
      if (key in raw) {
        const value = (raw as Record<typeof key, unknown>)[key]
        if (Array.isArray(value)) return value
      }
    }
  }
  return []
}

export async function categoriesApi(params?: {
  transaction_type?: "penerimaan" | "pengeluaran"
}): Promise<TransactionCategory[]> {
  const raw = await get<unknown>("/transaction-categories", params as QueryParams)
  return pickArray(raw) as TransactionCategory[]
}

export const transactionCategoriesApi = {
  create: (data: {
    name: string
    transaction_type: "penerimaan" | "pengeluaran"
    default_account_id: number
    description?: string | null
  }) => post<TransactionCategory>("/transaction-categories", data),
}

// ---------- Assets ----------
export const assetsApi = {
  list: (params?: { q?: string; asset_type?: string; status?: string; page?: number; limit?: number }) =>
    get<Paginated<Asset>>("/assets", params),
  get: (id: string) => get<Asset>(`/assets/${id}`),
  create: (data: Partial<Asset>) => post<Asset>("/assets", data),
  update: (id: string, data: Partial<Asset>) => put<Asset>(`/assets/${id}`, data),
  documents: (id: string) => get<AssetDocument[] | Paginated<AssetDocument>>(`/assets/${id}/documents`),
  uploadDocument: (id: string, file: File, documentType?: string, description?: string) => {
    const form = new FormData()
    form.append("file", file)
    if (documentType) form.append("document_type", documentType)
    if (description) form.append("description", description)
    return post<AssetDocument>(`/assets/${id}/documents`, form)
  },
  history: (id: string) => get<AssetHistoryEntry[] | Paginated<AssetHistoryEntry>>(`/assets/${id}/history`),
}

// ---------- Accounting ----------
export const accountsApi = {
  list: (params?: { q?: string; account_type?: string; is_active?: string }) =>
    get<Account[] | Paginated<Account>>("/accounts", params),
  create: (data: { code: string; name: string; account_type: string; parent_id?: string | null }) =>
    post<Account>("/accounts", data),
}

export const journalsApi = {
  list: (params?: JournalListParams) =>
    get<Paginated<Journal>>("/journals", params as QueryParams),
  get: (id: string) => get<Journal>(`/journals/${id}`),
  post: (id: string) => post<Journal>(`/journals/${id}/post`),
}

export const ledgerApi = {
  get: (params: { account_id: string; date_from?: string; date_to?: string; page?: number; limit?: number }) =>
    get<Paginated<LedgerEntry>>("/ledger", params),
}

export const trialBalanceApi = {
  get: (date?: string) =>
    get<TrialBalanceRow[] | { rows?: TrialBalanceRow[]; items?: TrialBalanceRow[] }>(
      "/trial-balance",
      date ? { date } : undefined,
    ),
}

// ---------- Dashboard ----------
export const dashboardApi = {
  summary: () => get<DashboardSummary>("/dashboard/summary"),
  transactions: async (limit = 10) =>
    mapTxPage(await get<Paginated<Transaction>>("/dashboard/transactions", { limit })),
  cashFlow: (months = 12) =>
    get<CashFlowPoint[] | { items?: CashFlowPoint[] }>("/dashboard/cash-flow", { months }),
  assets: () => get<AssetDistributionItem[] | { items?: AssetDistributionItem[] }>("/dashboard/assets"),
}

// ---------- Reports ----------
export const reportsApi = {
  financialPosition: (date?: string) =>
    get<FinancialPositionReport>("/reports/financial-position", date ? { date } : undefined),
  waqfAssets: (dateFrom?: string, dateTo?: string) =>
    get<WaqfAssetsReport>(
      "/reports/waqf-assets",
      dateFrom || dateTo ? { date_from: dateFrom, date_to: dateTo } : undefined,
    ),
  activities: (dateFrom?: string, dateTo?: string) =>
    get<ActivitiesReport>(
      "/reports/activities",
      dateFrom || dateTo ? { date_from: dateFrom, date_to: dateTo } : undefined,
    ),
  cashFlow: (dateFrom?: string, dateTo?: string) =>
    get<CashFlowReport>(
      "/reports/cash-flow",
      dateFrom || dateTo ? { date_from: dateFrom, date_to: dateTo } : undefined,
    ),
  worksheet: (date?: string) =>
    get<WorksheetReport>("/reports/worksheet", date ? { date } : undefined),
  managedAssets: (dateFrom?: string, dateTo?: string) =>
    get<ManagedAssetsReport>(
      "/reports/managed-assets",
      dateFrom || dateTo ? { date_from: dateFrom, date_to: dateTo } : undefined,
    ),
  notes: () => get<NotesSummary>("/reports/notes"),
}

// ---------- Settings ----------
export const settingsApi = {
  org: () => get<{ name: string }>("/settings/org"),
}

// ---------- Audit logs ----------
export const auditApi = {
  list: (params?: {
    q?: string
    action?: string
    entity_type?: string
    entity_id?: string
    date_from?: string
    date_to?: string
    page?: number
    limit?: number
  }) => get<Paginated<AuditLog>>("/audit-logs", params),
  summary: () => get<AuditSummary>("/audit-logs/summary"),
}

// ---------- CALK ----------
export const calkApi = {
  list: () => get<CalkNote[]>("/calk"),
  create: (data: { title: string; content: string }) => post<CalkNote>("/calk", data),
  update: (id: number, data: { title?: string; content?: string }) => put<CalkNote>(`/calk/${id}`, data),
  move: (id: number, direction: "up" | "down") => post<CalkNote[]>(`/calk/${id}/move`, { direction }),
  remove: (id: number) => request<void>(`/calk/${id}`, { method: "DELETE" }),
}

// ---------- Arsip dokumen ----------
export interface DocumentInput {
  title: string
  category: string
  description?: string
  doc_date?: string
  asset_id?: number | null
  wakif_id?: number | null
  transaction_id?: number | null
}

export const documentsApi = {
  list: (params?: {
    q?: string
    category?: string
    asset_id?: number
    wakif_id?: number
    transaction_id?: number
    page?: number
    limit?: number
  }) => get<Paginated<ArchiveDocument>>("/documents", params),
  summary: () => get<DocumentSummary>("/documents/summary"),
  upload: (file: File, data: DocumentInput) => {
    const form = new FormData()
    form.append("file", file)
    for (const [k, v] of Object.entries(data)) {
      if (v !== undefined && v !== null && v !== "") form.append(k, String(v))
    }
    return post<ArchiveDocument>("/documents", form)
  },
  update: (id: number, data: Partial<DocumentInput>) =>
    put<ArchiveDocument>(`/documents/${id}`, {
      ...data,
      asset_id: data.asset_id ?? null,
      wakif_id: data.wakif_id ?? null,
      transaction_id: data.transaction_id ?? null,
    }),
  remove: (id: number) => request<void>(`/documents/${id}`, { method: "DELETE" }),
  fileUrl: (id: number, download = false) => `${BASE}/documents/${id}/file${download ? "?download=1" : ""}`,
}

// Backend mengirim `is_active` (boolean); UI memakai `status`.
function withStatus(u: User & { is_active?: boolean }): User {
  return u.is_active === undefined ? u : { ...u, status: u.is_active ? "aktif" : "nonaktif" }
}

// ---------- Users (admin) ----------
export const usersApi = {
  list: async (params?: { q?: string; role?: string; page?: number; limit?: number }) => {
    const page = await get<Paginated<User & { is_active?: boolean }>>("/users", params)
    return { ...page, items: page.items.map(withStatus) } as Paginated<User>
  },
  create: (data: { name: string; email: string; role: string; password?: string; status?: string }) =>
    post<User>("/users", data),
  update: (id: string, data: Partial<{ name: string; email: string; role: string; status: string }>) =>
    put<User>(`/users/${id}`, data),
  setStatus: (id: string, status: "aktif" | "nonaktif") =>
    patch<User>(`/users/${id}/status`, { is_active: status === "aktif" }),
}

// ---------- Normalizers for tolerant list shapes ----------
export function normalizeList<T>(
  raw: T[] | Paginated<T> | { items?: T[] } | { data?: T[] } | null | undefined,
): T[] {
  return pickArray(raw) as T[]
}

export function normalizePaginated<T>(
  raw: T[] | Paginated<T> | { items?: T[]; data?: T[] } | null | undefined,
  page = 1,
  limit = 10,
): Paginated<T> {
  if (raw == null) return { items: [], total: 0, page, limit, total_pages: 0 }
  if (Array.isArray(raw)) {
    // Client-side slice fallback for plain-array backends.
    const start = (page - 1) * limit
    return {
      items: raw.slice(start, start + limit),
      total: raw.length,
      page,
      limit,
      total_pages: Math.max(1, Math.ceil(raw.length / limit)),
    }
  }
  const p = raw as Paginated<T>
  const items = normalizeList(raw)
  const total = p.total ?? items.length
  const resolvedPage = p.page ?? page
  const resolvedLimit = p.limit ?? limit
  return {
    items,
    total,
    page: resolvedPage,
    limit: resolvedLimit,
    total_pages:
      p.total_pages ?? Math.max(1, Math.ceil(total / resolvedLimit)),
  }
}

export { get, post, put, patch }
