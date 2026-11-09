export type Change = { from: unknown; to: unknown };

const norm = (v: unknown) => (v === undefined || v === "" ? null : v);

/**
 * Bandingkan data sebelum dan sesudah untuk daftar field yang diperbolehkan.
 * Hanya field yang benar-benar berubah yang dikembalikan, dalam bentuk { field: { from, to } }.
 * Field yang tidak dikirim (undefined di `after`) dianggap tidak diubah.
 */
export function diffFields(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  fields: readonly string[]
): Record<string, Change> {
  const out: Record<string, Change> = {};
  for (const f of fields) {
    if (!(f in after) || after[f] === undefined) continue;
    const a = norm(before[f]);
    const b = norm(after[f]);
    if (a !== b) out[f] = { from: a, to: b };
  }
  return out;
}
