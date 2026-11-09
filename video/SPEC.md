# SPEC — Video tutorial SIKW-BWI

GOAL: penonton (bendahara, pemeriksa, pengelola aset, admin) bisa memakai SIKW-BWI sendiri setelah menonton, dan paham *kenapa* alurnya begitu.
OUTPUT: Remotion, 1920×1080, 30 fps, ±9 menit.

## LOOK
- Medium: UI aplikasi asli (light mode), direkam 2560×1440, ditampilkan di window 1440×810.
- Ground: `#ececef` rata + butir 5% (multiply). Tanpa glow, tanpa gradien latar.
- Ink: `#202024`; muted `#6b6b73`; dim `#9b9ba3`. Accent emas: isi/garis `#dba548`, teks `#94650f`. Hanya untuk: penanda elemen, judul bab aktif, kata kunci UI di subtitle, garis progres.
- Type: Geist Variable (font app). Judul bab 132 px / 650 / −5%; heading 64–92 px / 640–650 / −4%; body 28–36 px; minimum 14 px (panel) dan 33 px untuk teks yang harus dibaca (subtitle 36 px).
- Kartu: putih, border `rgba(24,24,27,.09)`, radius 14–18, bayangan lembut (≤ .28).

## OBJECTS
- Maskot "Tunas": tubuh ivory clearcoat, mata hitam mengilap, tunas daun; bayangan kontak lembut (tanpa cincin).
- Slip transaksi = kartu detail transaksi di app (jenis, jumlah berwarna, judul, kode, status badge).
- Penanda: bingkai emas 2 px + tab label emas yang menempel di sisi atasnya.

## MOTION
- Kurva standar `cubic-bezier(0.32, 0.72, 0, 1)`; pegas 0.75–0.8 untuk window & maskot (posisi/skala saja).
- Teks: per kata blur 6→0 px, 0.16 s, jeda 0.067 s, tanpa geser; judul diam setelah mendarat.
- Transisi (punya sebab): klik ke halaman → halaman baru mengendap dari 1.018; antar-bab → whip ke kiri (ease-in, blur); judul bab → menyusut jadi heading konsep; konsep → window naik (pegas, miring 3D 10°→0); langkah → blur-swap judul di bilah window.
- Konsep: satu diagram tumbuh; setiap bagian muncul saat narasi menyebutnya (timestamp kata TTS).

## SOUND
- Narasi edge-tts `id-ID-GadisNeural` −2%, −16 LUFS; musik orisinal 84 BPM −20 LUFS, ducking 62% saat bicara.
- SFX orisinal: klik, ketikan, whoosh (transisi), impact (judul bab), chime (aksi selesai).

## BANNED
Eyebrow kecil huruf kapital berspasi lebar; font mono; label "01 / 02"; angka outline; teks bergradien; glow/bloom/cincin bercahaya; kartu kaca; latar void gelap dengan bulatan cahaya; sparkle; deretan 3–4 kartu ber-ikon bulat; grid KPI; sudut bingkai dekoratif; cincin klik; loop napas/denyut pada judul & UI; semua elemen fade + slide-up; logo menempel di pojok.

## QA
Per bab: kartu judul, puncak konsep, satu frame demo dengan penanda aktif; intro; penutup (rekap, stack, terima kasih).
