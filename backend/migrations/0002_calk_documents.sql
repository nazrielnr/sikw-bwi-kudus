-- 0002: CALK (catatan atas laporan keuangan) yang dapat diisi pengguna + Digital Archive dokumen.

PRAGMA foreign_keys = ON;

-- 1. calk_notes: catatan penjelas laporan keuangan, urut menurut sort_order
CREATE TABLE calk_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_by INTEGER REFERENCES users(id),
  updated_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_calk_notes_sort ON calk_notes(sort_order);

-- 2. documents: arsip dokumen terpusat (file di R2, metadata di sini)
CREATE TABLE documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  doc_number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'sertifikat_tanah','akta_ikrar_wakaf','bukti_transaksi','laporan_keuangan',
    'penilaian_aset','kerja_sama','legalitas_nazhir','lainnya'
  )),
  description TEXT,
  doc_date TEXT,
  asset_id INTEGER REFERENCES assets(id),
  wakif_id INTEGER REFERENCES wakif(id),
  transaction_id INTEGER REFERENCES transactions(id),
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL DEFAULT 0,
  content_type TEXT,
  object_key TEXT NOT NULL UNIQUE,
  uploaded_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_documents_category ON documents(category);
CREATE INDEX idx_documents_asset_id ON documents(asset_id);
CREATE INDEX idx_documents_wakif_id ON documents(wakif_id);
CREATE INDEX idx_documents_transaction_id ON documents(transaction_id);
CREATE INDEX idx_documents_created_at ON documents(created_at);

-- 3. Pindahkan dokumen aset lama ke arsip (file R2 tetap, hanya metadata yang disalin)
INSERT INTO documents (doc_number, title, category, description, asset_id, file_name, file_size, content_type, object_key, uploaded_by, created_at)
SELECT 'MIG-' || id,
       CASE WHEN description IS NOT NULL AND trim(description) <> '' THEN description ELSE file_name END,
       CASE document_type
         WHEN 'sertifikat' THEN 'sertifikat_tanah'
         WHEN 'sertifikat_tanah' THEN 'sertifikat_tanah'
         WHEN 'aiw' THEN 'akta_ikrar_wakaf'
         WHEN 'akta_ikrar_wakaf' THEN 'akta_ikrar_wakaf'
         WHEN 'penilaian' THEN 'penilaian_aset'
         WHEN 'bukti_transaksi' THEN 'bukti_transaksi'
         ELSE 'lainnya' END,
       description, asset_id, file_name, file_size, content_type, object_key, uploaded_by, created_at
FROM asset_documents;

UPDATE documents
SET doc_number = 'DOK-' || strftime('%Y', created_at) || '-' ||
  printf('%04d', (SELECT COUNT(*) FROM documents d2
                  WHERE strftime('%Y', d2.created_at) = strftime('%Y', documents.created_at)
                    AND d2.id <= documents.id))
WHERE doc_number LIKE 'MIG-%';
