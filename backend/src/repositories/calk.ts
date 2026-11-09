import type { D1Database } from "@cloudflare/workers-types";

export interface CalkRow {
  id: number;
  sort_order: number;
  title: string;
  content: string;
  created_by: number | null;
  updated_by: number | null;
  created_at: string;
  updated_at: string;
  created_by_name?: string | null;
  updated_by_name?: string | null;
}

const SELECT = `SELECT n.*, cu.name AS created_by_name, uu.name AS updated_by_name
  FROM calk_notes n
  LEFT JOIN users cu ON cu.id = n.created_by
  LEFT JOIN users uu ON uu.id = n.updated_by`;

export function calkRepo(db: D1Database) {
  async function list(): Promise<CalkRow[]> {
    const r = await db.prepare(`${SELECT} ORDER BY n.sort_order, n.id`).all<CalkRow>();
    return r.results ?? [];
  }

  async function findById(id: number): Promise<CalkRow | null> {
    return db.prepare(`${SELECT} WHERE n.id = ?`).bind(id).first<CalkRow>();
  }

  async function create(d: { title: string; content: string; user_id: number }): Promise<CalkRow> {
    const max = await db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM calk_notes").first<{ m: number }>();
    const r = await db
      .prepare("INSERT INTO calk_notes (sort_order, title, content, created_by, updated_by) VALUES (?, ?, ?, ?, ?)")
      .bind((max?.m ?? 0) + 1, d.title, d.content, d.user_id, d.user_id)
      .run();
    return (await findById(Number(r.meta.last_row_id)))!;
  }

  async function update(id: number, d: { title?: string; content?: string; user_id: number }): Promise<CalkRow | null> {
    await db
      .prepare(
        `UPDATE calk_notes SET title = COALESCE(?, title), content = COALESCE(?, content),
           updated_by = ?, updated_at = datetime('now') WHERE id = ?`
      )
      .bind(d.title ?? null, d.content ?? null, d.user_id, id)
      .run();
    return findById(id);
  }

  async function remove(id: number): Promise<void> {
    await db.prepare("DELETE FROM calk_notes WHERE id = ?").bind(id).run();
  }

  /** Tukar urutan dengan catatan tetangga (arah -1 = naik, 1 = turun). */
  async function move(id: number, dir: -1 | 1): Promise<void> {
    const all = await list();
    const i = all.findIndex((n) => n.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= all.length) return;
    const a = all[i]!;
    const b = all[j]!;
    await db.batch([
      db.prepare("UPDATE calk_notes SET sort_order = ? WHERE id = ?").bind(b.sort_order, a.id),
      db.prepare("UPDATE calk_notes SET sort_order = ? WHERE id = ?").bind(a.sort_order, b.id),
    ]);
    // jaga-jaga bila dua catatan sempat memiliki sort_order sama
    if (a.sort_order === b.sort_order) {
      await db.batch(all.map((n, idx) => db.prepare("UPDATE calk_notes SET sort_order = ? WHERE id = ?").bind(idx + 1, n.id)));
      const fresh = await list();
      const x = fresh.findIndex((n) => n.id === id);
      const y = x + dir;
      if (y >= 0 && y < fresh.length) {
        await db.batch([
          db.prepare("UPDATE calk_notes SET sort_order = ? WHERE id = ?").bind(fresh[y]!.sort_order, fresh[x]!.id),
          db.prepare("UPDATE calk_notes SET sort_order = ? WHERE id = ?").bind(fresh[x]!.sort_order, fresh[y]!.id),
        ]);
      }
    }
  }

  return { list, findById, create, update, remove, move };
}
