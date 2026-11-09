import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../types";
import { requireRoles, badRequest, notFound, ipOf } from "../middleware/auth";
import { documentsRepo, DOCUMENT_CATEGORIES, type DocumentRow } from "../repositories/documents";
import { assetsRepo } from "../repositories/assets";
import { wakifRepo } from "../repositories/wakif";
import { transactionsRepo } from "../repositories/transactions";
import { auditRepo } from "../repositories/audit";
import { diffFields } from "../utils/audit-diff";
import { currentYear } from "../utils/numbers";
import { parsePageQuery, buildPage } from "../utils/pagination";

export const documentRoutes = new Hono<AppEnv>();

const WRITERS = ["admin", "bendahara", "pengelola_aset"] as const;
const MAX_BYTES = 10 * 1024 * 1024;

/** Ekstensi yang diizinkan → apakah aman ditampilkan langsung di browser (pdf & gambar). */
const ALLOWED: Record<string, { inline: boolean }> = {
  pdf: { inline: true },
  jpg: { inline: true },
  jpeg: { inline: true },
  png: { inline: true },
  webp: { inline: true },
  doc: { inline: false },
  docx: { inline: false },
  xls: { inline: false },
  xlsx: { inline: false },
  ppt: { inline: false },
  pptx: { inline: false },
  csv: { inline: false },
  txt: { inline: false },
};

const category = z.enum(DOCUMENT_CATEGORIES);
const optId = z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().int().positive().nullable());
const optText = (max: number) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().trim().max(max).nullable().optional());
const optDate = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal dokumen harus YYYY-MM-DD").nullable().optional()
);

const metaSchema = z.object({
  title: z.string().trim().min(1, "Judul dokumen wajib diisi").max(200),
  category,
  description: optText(1000),
  doc_date: optDate,
  asset_id: optId,
  wakif_id: optId,
  transaction_id: optId,
});
const metaUpdateSchema = metaSchema.partial();

function idOf(raw: string | undefined): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw badRequest("Invalid id");
  return id;
}

function present(d: DocumentRow) {
  return {
    id: d.id,
    doc_number: d.doc_number,
    title: d.title,
    category: d.category,
    description: d.description,
    doc_date: d.doc_date,
    asset_id: d.asset_id,
    asset_name: d.asset_name ?? null,
    asset_code: d.asset_code ?? null,
    wakif_id: d.wakif_id,
    wakif_name: d.wakif_name ?? null,
    transaction_id: d.transaction_id,
    transaction_number: d.transaction_number ?? null,
    file_name: d.file_name,
    file_size: d.file_size,
    content_type: d.content_type,
    uploaded_by: d.uploaded_by,
    uploaded_by_name: d.uploaded_by_name ?? null,
    created_at: d.created_at,
    updated_at: d.updated_at,
    url: `/api/v1/documents/${d.id}/file`,
  };
}

async function assertLinks(
  db: D1Database,
  m: { asset_id?: number | null; wakif_id?: number | null; transaction_id?: number | null }
) {
  if (m.asset_id && !(await assetsRepo(db).findById(m.asset_id))) throw badRequest("Aset tidak ditemukan");
  if (m.wakif_id && !(await wakifRepo(db).findById(m.wakif_id))) throw badRequest("Wakif tidak ditemukan");
  if (m.transaction_id && !(await transactionsRepo(db).findById(m.transaction_id))) throw badRequest("Transaksi tidak ditemukan");
}

const extOf = (name: string) => (name.includes(".") ? name.split(".").pop()!.toLowerCase() : "");

// Semua peran yang login dapat melihat arsip.
documentRoutes.get("/summary", async (c) => {
  return c.json({ success: true, data: await documentsRepo(c.env.DB).summary() });
});

documentRoutes.get("/", async (c) => {
  const q = parsePageQuery(c.req.url);
  const sp = c.req.query();
  const num = (v?: string) => (v && Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : undefined);
  const { items, total } = await documentsRepo(c.env.DB).list({
    q: sp.q?.trim() || undefined,
    category: sp.category && (DOCUMENT_CATEGORIES as readonly string[]).includes(sp.category) ? sp.category : undefined,
    asset_id: num(sp.asset_id),
    wakif_id: num(sp.wakif_id),
    transaction_id: num(sp.transaction_id),
    limit: q.limit,
    offset: q.offset,
  });
  return c.json({ success: true, data: buildPage(items.map(present), total, q) });
});

documentRoutes.post("/", requireRoles(...WRITERS), async (c) => {
  const db = c.env.DB;
  const form = await c.req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw badRequest("Field 'file' (multipart) wajib diisi");
  if (file.size === 0) throw badRequest("File kosong");
  if (file.size > MAX_BYTES) throw badRequest("Ukuran file maksimal 10MB");
  const ext = extOf(file.name);
  if (!ALLOWED[ext]) {
    throw badRequest(`Jenis file .${ext || "?"} tidak didukung. Gunakan: ${Object.keys(ALLOWED).join(", ")}`);
  }
  const parsed = metaSchema.safeParse({
    title: form.get("title") ?? file.name,
    category: form.get("category") ?? "lainnya",
    description: form.get("description"),
    doc_date: form.get("doc_date"),
    asset_id: form.get("asset_id"),
    wakif_id: form.get("wakif_id"),
    transaction_id: form.get("transaction_id"),
  });
  if (!parsed.success) throw badRequest(parsed.error.issues[0]?.message ?? "Invalid input");
  const m = parsed.data;
  await assertLinks(db, m);

  const user = c.get("currentUser");
  const repo = documentsRepo(db);
  const objectKey = `documents/${currentYear()}/${crypto.randomUUID()}.${ext}`;
  await c.env.BUCKET.put(objectKey, file.stream(), {
    httpMetadata: { contentType: file.type || "application/octet-stream" },
  });
  let doc: DocumentRow;
  try {
    doc = await repo.insert({
      doc_number: await repo.nextNumber(currentYear()),
      title: m.title,
      category: m.category,
      description: m.description ?? null,
      doc_date: m.doc_date ?? null,
      asset_id: m.asset_id,
      wakif_id: m.wakif_id,
      transaction_id: m.transaction_id,
      file_name: file.name,
      file_size: file.size,
      content_type: file.type || "application/octet-stream",
      object_key: objectKey,
      uploaded_by: user.id,
    });
  } catch (err) {
    await c.env.BUCKET.delete(objectKey); // jangan tinggalkan file yatim di storage
    throw err;
  }
  await auditRepo(db).write(user, "document_upload", "document", doc.id, {
    label: `${doc.doc_number} ${doc.title}`,
    doc_number: doc.doc_number,
    title: doc.title,
    category: doc.category,
    file_name: doc.file_name,
    file_size: doc.file_size,
  }, ipOf(c));
  return c.json({ success: true, data: present(doc) }, 201);
});

documentRoutes.get("/:id", async (c) => {
  const doc = await documentsRepo(c.env.DB).findById(idOf(c.req.param("id")));
  if (!doc) throw notFound("Dokumen tidak ditemukan");
  return c.json({ success: true, data: present(doc) });
});

documentRoutes.get("/:id/file", async (c) => {
  const id = idOf(c.req.param("id"));
  const doc = await documentsRepo(c.env.DB).findById(id);
  if (!doc) throw notFound("Dokumen tidak ditemukan");
  const obj = await c.env.BUCKET.get(doc.object_key);
  if (!obj) throw notFound("File tidak ditemukan di storage");
  const download = c.req.query("download") === "1";
  const inline = !download && (ALLOWED[extOf(doc.file_name)]?.inline ?? false);
  const ascii = doc.file_name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return new Response(obj.body, {
    headers: {
      "Content-Type": doc.content_type ?? "application/octet-stream",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(doc.file_name)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=300",
    },
  });
});

documentRoutes.put("/:id", requireRoles(...WRITERS), async (c) => {
  const id = idOf(c.req.param("id"));
  const parsed = metaUpdateSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) throw badRequest(parsed.error.issues[0]?.message ?? "Invalid input");
  const db = c.env.DB;
  const repo = documentsRepo(db);
  const existing = await repo.findById(id);
  if (!existing) throw notFound("Dokumen tidak ditemukan");
  await assertLinks(db, parsed.data);
  const updated = await repo.update(id, parsed.data);
  const changes = diffFields(
    existing as unknown as Record<string, unknown>,
    parsed.data as Record<string, unknown>,
    ["title", "category", "description", "doc_date", "asset_id", "wakif_id", "transaction_id"]
  );
  if (Object.keys(changes).length > 0) {
    await auditRepo(db).write(c.get("currentUser"), "document_update", "document", id, {
      label: `${existing.doc_number} ${existing.title}`,
      changes,
    }, ipOf(c));
  }
  return c.json({ success: true, data: present(updated!) });
});

documentRoutes.delete("/:id", requireRoles(...WRITERS), async (c) => {
  const id = idOf(c.req.param("id"));
  const db = c.env.DB;
  const repo = documentsRepo(db);
  const doc = await repo.findById(id);
  if (!doc) throw notFound("Dokumen tidak ditemukan");
  await repo.remove(id);
  await c.env.BUCKET.delete(doc.object_key);
  await auditRepo(db).write(c.get("currentUser"), "document_delete", "document", id, {
    label: `${doc.doc_number} ${doc.title}`,
    doc_number: doc.doc_number,
    title: doc.title,
    category: doc.category,
    file_name: doc.file_name,
  }, ipOf(c));
  return c.json({ success: true, data: { message: "Dokumen dihapus" } });
});
