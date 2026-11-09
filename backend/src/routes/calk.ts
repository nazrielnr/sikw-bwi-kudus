import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../types";
import { requireRoles, badRequest, notFound, ipOf } from "../middleware/auth";
import { calkRepo } from "../repositories/calk";
import { auditRepo } from "../repositories/audit";
import { diffFields } from "../utils/audit-diff";

export const calkRoutes = new Hono<AppEnv>();

const noteSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi").max(200),
  content: z.string().trim().min(1, "Isi catatan wajib diisi").max(20000),
});
const noteUpdateSchema = noteSchema.partial();
const moveSchema = z.object({ direction: z.enum(["up", "down"]) });

const WRITERS = ["admin", "bendahara"] as const;

function idOf(raw: string | undefined): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw badRequest("Invalid id");
  return id;
}

// Semua peran dapat membaca CALK.
calkRoutes.get("/", async (c) => {
  return c.json({ success: true, data: await calkRepo(c.env.DB).list() });
});

calkRoutes.post("/", requireRoles(...WRITERS), async (c) => {
  const parsed = noteSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) throw badRequest(parsed.error.issues[0]?.message ?? "Invalid input");
  const user = c.get("currentUser");
  const created = await calkRepo(c.env.DB).create({ ...parsed.data, user_id: user.id });
  await auditRepo(c.env.DB).write(user, "calk_create", "calk", created.id, {
    label: created.title,
    title: created.title,
    content: created.content.slice(0, 300),
  }, ipOf(c));
  return c.json({ success: true, data: created }, 201);
});

calkRoutes.put("/:id", requireRoles(...WRITERS), async (c) => {
  const id = idOf(c.req.param("id"));
  const parsed = noteUpdateSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) throw badRequest(parsed.error.issues[0]?.message ?? "Invalid input");
  const repo = calkRepo(c.env.DB);
  const existing = await repo.findById(id);
  if (!existing) throw notFound("Catatan tidak ditemukan");
  const user = c.get("currentUser");
  const updated = await repo.update(id, { ...parsed.data, user_id: user.id });
  const changes = diffFields(existing as unknown as Record<string, unknown>, parsed.data, ["title", "content"]);
  if (Object.keys(changes).length > 0) {
    await auditRepo(c.env.DB).write(user, "calk_update", "calk", id, { label: existing.title, changes }, ipOf(c));
  }
  return c.json({ success: true, data: updated });
});

calkRoutes.post("/:id/move", requireRoles(...WRITERS), async (c) => {
  const id = idOf(c.req.param("id"));
  const parsed = moveSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) throw badRequest("direction harus 'up' atau 'down'");
  const repo = calkRepo(c.env.DB);
  const existing = await repo.findById(id);
  if (!existing) throw notFound("Catatan tidak ditemukan");
  await repo.move(id, parsed.data.direction === "up" ? -1 : 1);
  return c.json({ success: true, data: await repo.list() });
});

calkRoutes.delete("/:id", requireRoles(...WRITERS), async (c) => {
  const id = idOf(c.req.param("id"));
  const repo = calkRepo(c.env.DB);
  const existing = await repo.findById(id);
  if (!existing) throw notFound("Catatan tidak ditemukan");
  await repo.remove(id);
  await auditRepo(c.env.DB).write(c.get("currentUser"), "calk_delete", "calk", id, {
    label: existing.title,
    title: existing.title,
    content: existing.content.slice(0, 300),
  }, ipOf(c));
  return c.json({ success: true, data: { message: "Catatan dihapus" } });
});
