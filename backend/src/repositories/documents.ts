import type { D1Database } from "@cloudflare/workers-types";

export const DOCUMENT_CATEGORIES = [
  "sertifikat_tanah",
  "akta_ikrar_wakaf",
  "bukti_transaksi",
  "laporan_keuangan",
  "penilaian_aset",
  "kerja_sama",
  "legalitas_nazhir",
  "lainnya",
] as const;
export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export interface DocumentRow {
  id: number;
  doc_number: string;
  title: string;
  category: DocumentCategory;
  description: string | null;
  doc_date: string | null;
  asset_id: number | null;
  wakif_id: number | null;
  transaction_id: number | null;
  file_name: string;
  file_size: number;
  content_type: string | null;
  object_key: string;
  uploaded_by: number | null;
  created_at: string;
  updated_at: string;
  asset_name?: string | null;
  asset_code?: string | null;
  wakif_name?: string | null;
  transaction_number?: string | null;
  uploaded_by_name?: string | null;
}

const SELECT = `SELECT d.*, a.name AS asset_name, a.asset_code AS asset_code, w.name AS wakif_name,
    t.transaction_number AS transaction_number, u.name AS uploaded_by_name
  FROM documents d
  LEFT JOIN assets a ON a.id = d.asset_id
  LEFT JOIN wakif w ON w.id = d.wakif_id
  LEFT JOIN transactions t ON t.id = d.transaction_id
  LEFT JOIN users u ON u.id = d.uploaded_by`;

export interface DocumentFilter {
  q?: string;
  category?: string;
  asset_id?: number;
  wakif_id?: number;
  transaction_id?: number;
  limit: number;
  offset: number;
}

export function documentsRepo(db: D1Database) {
  async function list(f: DocumentFilter): Promise<{ items: DocumentRow[]; total: number }> {
    const where: string[] = ["1=1"];
    const params: unknown[] = [];
    if (f.q) {
      where.push(
        "(d.title LIKE ? OR d.doc_number LIKE ? OR d.file_name LIKE ? OR d.description LIKE ? OR a.name LIKE ? OR a.asset_code LIKE ? OR w.name LIKE ?)"
      );
      const like = `%${f.q}%`;
      params.push(like, like, like, like, like, like, like);
    }
    if (f.category) { where.push("d.category = ?"); params.push(f.category); }
    if (f.asset_id !== undefined) { where.push("d.asset_id = ?"); params.push(f.asset_id); }
    if (f.wakif_id !== undefined) { where.push("d.wakif_id = ?"); params.push(f.wakif_id); }
    if (f.transaction_id !== undefined) { where.push("d.transaction_id = ?"); params.push(f.transaction_id); }
    const whereSql = where.join(" AND ");
    const from = `FROM documents d
      LEFT JOIN assets a ON a.id = d.asset_id
      LEFT JOIN wakif w ON w.id = d.wakif_id
      WHERE ${whereSql}`;
    const totalRow = await db.prepare(`SELECT COUNT(*) AS n ${from}`).bind(...params).first<{ n: number }>();
    const r = await db
      .prepare(`${SELECT} WHERE ${whereSql} ORDER BY d.id DESC LIMIT ? OFFSET ?`)
      .bind(...params, f.limit, f.offset)
      .all<DocumentRow>();
    return { items: r.results ?? [], total: totalRow?.n ?? 0 };
  }

  async function summary(): Promise<{ total: number; total_size: number; by_category: { category: string; n: number; size: number }[] }> {
    const r = await db
      .prepare("SELECT category, COUNT(*) AS n, COALESCE(SUM(file_size),0) AS size FROM documents GROUP BY category")
      .all<{ category: string; n: number; size: number }>();
    const rows = r.results ?? [];
    return {
      total: rows.reduce((s, x) => s + x.n, 0),
      total_size: rows.reduce((s, x) => s + x.size, 0),
      by_category: rows,
    };
  }

  async function findById(id: number): Promise<DocumentRow | null> {
    return db.prepare(`${SELECT} WHERE d.id = ?`).bind(id).first<DocumentRow>();
  }

  /** Nomor dokumen berikutnya: DOK-{tahun}-{urut}, berdasarkan nomor terbesar tahun itu. */
  async function nextNumber(year: number): Promise<string> {
    const prefix = `DOK-${year}-`;
    const row = await db
      .prepare("SELECT MAX(CAST(substr(doc_number, ?) AS INTEGER)) AS m FROM documents WHERE doc_number LIKE ?")
      .bind(prefix.length + 1, `${prefix}%`)
      .first<{ m: number | null }>();
    return `${prefix}${String((row?.m ?? 0) + 1).padStart(4, "0")}`;
  }

  async function insert(d: {
    doc_number: string;
    title: string;
    category: DocumentCategory;
    description: string | null;
    doc_date: string | null;
    asset_id: number | null;
    wakif_id: number | null;
    transaction_id: number | null;
    file_name: string;
    file_size: number;
    content_type: string | null;
    object_key: string;
    uploaded_by: number;
  }): Promise<DocumentRow> {
    const r = await db
      .prepare(
        `INSERT INTO documents (doc_number, title, category, description, doc_date, asset_id, wakif_id, transaction_id,
           file_name, file_size, content_type, object_key, uploaded_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        d.doc_number, d.title, d.category, d.description, d.doc_date, d.asset_id, d.wakif_id, d.transaction_id,
        d.file_name, d.file_size, d.content_type, d.object_key, d.uploaded_by
      )
      .run();
    return (await findById(Number(r.meta.last_row_id)))!;
  }

  async function update(
    id: number,
    d: Partial<Pick<DocumentRow, "title" | "category" | "description" | "doc_date" | "asset_id" | "wakif_id" | "transaction_id">>
  ): Promise<DocumentRow | null> {
    const sets: string[] = [];
    const params: unknown[] = [];
    for (const [k, v] of Object.entries(d)) {
      if (v === undefined) continue;
      sets.push(`${k} = ?`);
      params.push(v);
    }
    if (sets.length) {
      sets.push("updated_at = datetime('now')");
      await db.prepare(`UPDATE documents SET ${sets.join(", ")} WHERE id = ?`).bind(...params, id).run();
    }
    return findById(id);
  }

  async function remove(id: number): Promise<void> {
    await db.prepare("DELETE FROM documents WHERE id = ?").bind(id).run();
  }

  return { list, summary, findById, nextNumber, insert, update, remove };
}
