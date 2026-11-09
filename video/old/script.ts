/**
 * Skrip narasi + struktur scene video demo SIKW-BWI Kudus.
 * `id` dipakai sebagai nama file audio: public/audio/<id>.mp3
 */
export interface SceneScript {
  id: string
  title: string
  /** Subtitle singkat yang tampil di bawah judul */
  subtitle?: string
  narration: string
  /** Breakdown langkah penggunaan per fitur (tampil sebagai daftar bernomor) */
  steps?: string[]
}

export const VOICE = "id-ID-GadisNeural"

export const SCRIPT: SceneScript[] = [
  {
    id: "intro",
    title: "SIKW-BWI Kabupaten Kudus",
    subtitle: "Sistem Informasi Keuangan Wakaf — Badan Wakaf Indonesia",
    narration:
      "Selamat datang di S I K W, B W I, Kabupaten Kudus. Sistem Informasi Keuangan Wakaf yang membantu Badan Wakaf Indonesia mencatat, mengelola, dan melaporkan dana serta aset wakaf secara transparan, sesuai standar akuntansi P S A K empat satu dua. Video ini akan memandu Anda halaman demi halaman, dan fitur demi fitur.",
  },
  {
    id: "login",
    title: "1. Masuk ke Sistem",
    subtitle: "Halaman Login",
    narration:
      "Langkah pertama, buka aplikasi di browser. Di halaman masuk atau login, masukkan email dan kata sandi Anda pada kolom yang tersedia, lalu klik tombol Masuk. Setiap akun terikat peran: admin, bendahara, pengelola aset, pemeriksa, atau pimpinan. Menu yang tampil menyesuaikan peran Anda, sehingga masing-masing hanya melihat data yang menjadi kewenangannya.",
    steps: [
      "Isi Email dan Kata Sandi",
      "Klik tombol Masuk",
      "Menu otomatis menyesuaikan peran Anda",
    ],
  },
  {
    id: "dashboard",
    title: "2. Dashboard",
    subtitle: "Ringkasan Keuangan Wakaf",
    narration:
      "Setelah masuk, Anda tiba di Dashboard. Ini pusat pantauan keuangan. Kartu besar di kiri menampilkan Total Penerimaan, Pengeluaran, Saldo Kas dan Bank, nilai Aset Wakaf, serta jumlah transaksi yang menunggu persetujuan. Kartu oranye di kanan menampilkan grafik Surplus Arus Kas. Gunakan tombol tiga B, enam B, dan dua belas B untuk mengganti rentang waktu grafik. Strip Terbaru di bawahnya merangkum transaksi terakhir, dan setiap kartu dapat diklik untuk masuk ke halaman terkait.",
    steps: [
      "Pantau ringkasan: penerimaan, pengeluaran, saldo, aset",
      "Klik 3B / 6B / 12B untuk rentang arus kas",
      "Klik transaksi di strip Terbaru untuk detail",
    ],
  },
  {
    id: "wakif",
    title: "3. Data Wakif",
    subtitle: "Para Pemberi Wakaf",
    narration:
      "Di menu Transaksi, pilih Wakif. Di sini terdaftar para pemberi wakaf. Gunakan tombol Tambah untuk mendaftarkan wakif baru, dan kotak pencarian untuk mencari nama. Klik salah satu baris untuk membuka riwayat wakaf dari orang tersebut, lengkap dengan total kontribusinya. Data wakif yang rapi membuat penerimaan wakaf mudah dilacak ke sumbernya.",
    steps: [
      "Buka menu Transaksi, lalu Wakif",
      "Klik Tambah untuk mendaftarkan wakif baru",
      "Klik baris wakif untuk melihat riwayat wakafnya",
    ],
  },
  {
    id: "penerimaan",
    title: "4. Mencatat Penerimaan",
    subtitle: "Wakaf Masuk",
    narration:
      "Untuk mencatat dana wakaf yang masuk, buka menu Transaksi, lalu Penerimaan, dan klik Tambah Penerimaan. Isi tanggal, wakif, akun kas atau bank tujuan, jumlah, dan keterangan. Setelah disimpan, sistem otomatis membuat jurnal berpasangan: kas bertambah di sisi debit, dan pendapatan wakaf tercatat di sisi kredit. Inilah dasar pembukuan berpasangan yang menjaga neraca selalu seimbang.",
    steps: [
      "Buka Transaksi > Penerimaan, klik Tambah",
      "Isi tanggal, wakif, akun kas, jumlah, keterangan",
      "Simpan: jurnal debit-kredit dibuat otomatis",
    ],
  },
  {
    id: "pengeluaran",
    title: "5. Mencatat Pengeluaran",
    subtitle: "Penyaluran Dana Wakaf",
    narration:
      "Penyaluran dana dicatat di menu Pengeluaran. Klik Tambah Pengeluaran, lalu isi tanggal, akun sumber dana, akun beban atau belanja, jumlah, serta keterangan tujuan penyaluran. Sama seperti penerimaan, jurnal terbentuk otomatis: beban bertambah di debit, kas berkurang di kredit. Dengan demikian setiap rupiah yang keluar selalu punya jejak akuntansi.",
    steps: [
      "Buka Transaksi > Pengeluaran, klik Tambah",
      "Pilih akun sumber dana dan akun beban",
      "Simpan: jurnal otomatis, kas berkurang tercatat",
    ],
  },
  {
    id: "approval",
    title: "6. Persetujuan Transaksi",
    subtitle: "Kontrol Sebelum Jurnal",
    narration:
      "Tidak semua transaksi langsung sah. Transaksi yang dimasukkan bendahara berstatus menunggu persetujuan. Pemeriksa atau pimpinan membuka menu Persetujuan Transaksi, menelaah rincian, lalu menyetujui atau menolak. Jika disetujui, jurnal otomatis diposting dan laporan diperbarui. Jika ditolak, transaksi kembali ke bendahara untuk diperbaiki. Alur ini mencegah data keliru masuk ke pembukuan resmi.",
    steps: [
      "Bendahara mengajukan transaksi",
      "Pemeriksa/pimpinan menelaah rincian",
      "Setujui: jurnal diposting; Tolak: kembali ke bendahara",
    ],
  },
  {
    id: "assets",
    title: "7. Aset Wakaf",
    subtitle: "Tanah, Bangunan, dan Kendaraan",
    narration:
      "Aset wakaf seperti tanah, bangunan, dan kendaraan dikelola di menu Aset Wakaf. Klik Tambah Aset untuk mencatat aset baru: jenis, tanggal perolehan, nilai, dan lokasi. Klik baris aset untuk membuka detailnya. Nilai aset inilah yang menjadi dasar Laporan Posisi Aset Wakaf, sehingga harta umat selalu terdata dan terlacak.",
    steps: [
      "Buka menu Aset Wakaf",
      "Tambah Aset: jenis, tanggal, nilai, lokasi",
      "Klik aset untuk detail dan riwayatnya",
    ],
  },
  {
    id: "accounting",
    title: "8. Modul Akuntansi",
    subtitle: "COA, Jurnal, Buku Besar, Neraca Saldo",
    narration:
      "Jantung pembukuan ada di modul Akuntansi. Bagan Akun atau C O A menyusun seluruh akun yang dipakai sistem. Jurnal Umum merekam setiap transaksi berpasangan. Klik nomor jurnal untuk melihat detailnya. Buku Besar menghimpun mutasi tiap akun, dan Neraca Saldo menguji keseimbangan total debit dan kredit. Jika neraca saldo seimbang, pembukuan Anda sehat. Kertas Kerja menyatukan semuanya sebagai dasar penyusunan laporan keuangan.",
    steps: [
      "Bagan Akun (COA): daftar akun sistem",
      "Jurnal Umum > klik nomor jurnal untuk detail",
      "Buku Besar: mutasi per akun",
      "Neraca Saldo: uji keseimbangan debit-kredit",
    ],
  },
  {
    id: "reports",
    title: "9. Laporan Keuangan",
    subtitle: "Standar PSAK 412",
    narration:
      "Semua data bermuara ke laporan. Di menu Laporan tersedia: Laporan Posisi Keuangan, Rincian Aset Wakaf, Laporan Aktivitas, Perubahan Aset Kelolaan, Arus Kas, dan Catatan atas Laporan Keuangan atau C A L K. Semuanya mengikuti standar P S A K empat satu dua tentang akuntansi wakaf. Gunakan tombol Cetak untuk mencetak laporan dalam format siap audit. Dari pencatatan hingga pelaporan, semua berdiri di atas data yang sama, sehingga konsisten dan dapat dipercaya.",
    steps: [
      "Posisi Keuangan, Rincian Aset, Aktivitas",
      "Perubahan Aset Kelolaan, Arus Kas, CALK",
      "Tombol Cetak: format siap audit",
    ],
  },
  {
    id: "admin",
    title: "10. Administrasi & Keamanan",
    subtitle: "Audit Trail, Pengguna, Pengaturan",
    narration:
      "Terakhir, administrasi. Menu Audit Trail merekam siapa melakukan apa dan kapan, sehingga setiap perubahan data dapat ditelusuri. Menu Pengguna, khusus admin, mengatur akun dan peran tiap orang. Di Pengaturan, Anda bisa mengubah tampilan dan preferensi akun. Dengan pembagian peran yang jelas dan jejak audit yang lengkap, amanah wakaf dikelola secara aman dan transparan. Terima kasih telah menyimak.",
    steps: [
      "Audit Trail: siapa melakukan apa dan kapan",
      "Pengguna (khusus admin): kelola akun & peran",
      "Pengaturan: preferensi tampilan akun",
    ],
  },
]
