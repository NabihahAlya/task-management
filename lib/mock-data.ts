// Data contoh untuk mendesain UI. Bentuknya mengikuti prisma/schema.prisma.

export type Role = "ADMIN" | "MEMBER";
// Alur dan prioritas mengikuti soal tes: To Do -> In Progress -> Done, Low/Medium/High
export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface User { id: string; name: string; email: string; image?: string | null; isAdmin: boolean }
export interface Project { id: string; title: string; description: string; ownerId: string; memberIds: string[]; createdAt: string }
export interface Category { id: string; projectId: string; name: string }
export interface Task { id: string; projectId: string; categoryId: string; assigneeId: string; title: string; description: string; dueDate: string; status: TaskStatus; priority: TaskPriority; result?: string }
export interface Comment { id: string; taskId: string; userId: string; content: string; date: string }
export interface Attachment { id: string; taskId: string; userId: string; fileName: string; size: number; isResult?: boolean }
export interface Log { id: string; projectId: string; userId: string; action: string; description: string; date: string }

export const statusLabel: Record<TaskStatus, string> = { TODO: "To Do", IN_PROGRESS: "In Progress", DONE: "Done" };
export const priorityLabel: Record<TaskPriority, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High" };
export const roleLabel: Record<Role, string> = { ADMIN: "Admin", MEMBER: "Member" };
export const statuses = Object.keys(statusLabel) as TaskStatus[];
export const priorities = Object.keys(priorityLabel) as TaskPriority[];

/** Status hanya boleh pindah satu langkah, tidak boleh loncat */
export const allowedStatuses = (current: TaskStatus) =>
  statuses.filter((s) => Math.abs(statuses.indexOf(s) - statuses.indexOf(current)) <= 1);

// Tanggal "hari ini" untuk data contoh, dibuat tetap supaya hasil render selalu sama
export const TODAY = "2026-12-25";

// Pengguna yang "dipakai" saat mencoba tiap peran
export const persona: Record<Role, string> = { ADMIN: "u1", MEMBER: "u2" };

export const initialUsers: User[] = [
  { id: "u1", name: "Admin", email: "admin@example.com", isAdmin: true },
  { id: "u2", name: "Rani Pratiwi", email: "rani@example.com", isAdmin: false },
  { id: "u3", name: "Dimas Saputra", email: "dimas@example.com", isAdmin: false },
  { id: "u4", name: "Sinta Lestari", email: "sinta@example.com", isAdmin: false },
  { id: "u5", name: "Bagas Wijaya", email: "bagas@example.com", isAdmin: false },
];

export const initialProjects: Project[] = [
  { id: "p1", title: "Website Toko Online", description: "Toko online untuk penjualan produk UMKM, ditargetkan rilis akhir Januari.\n\nArahan:\n1. Gunakan oranye sebagai warna utama\n2. Utamakan tampilan di ponsel\n3. Laporkan kendala lewat komentar task", ownerId: "u2", memberIds: ["u2", "u3", "u4"], createdAt: "2026-12-20" },
  { id: "p2", title: "Aplikasi Absensi", description: "Aplikasi absensi karyawan berbasis lokasi.\n\nArahan:\n1. Absensi hanya berlaku di dalam radius kantor\n2. Rekap bulanan harus mudah dibaca", ownerId: "u2", memberIds: ["u2", "u4"], createdAt: "2026-12-18" },
  { id: "p3", title: "Game Edukasi", description: "Game platformer untuk belajar berhitung bagi anak SD.\n\nArahan:\n1. Gaya gambar cerah dan ramah anak\n2. Kirim hasil sebelum deadline tiap task", ownerId: "u4", memberIds: ["u4", "u3", "u2"], createdAt: "2026-12-15" },
];

export const initialCategories: Category[] = [
  { id: "k1", projectId: "p1", name: "Desain" },
  { id: "k2", projectId: "p1", name: "Developer" },
  { id: "k7", projectId: "p1", name: "QA" },
  { id: "k8", projectId: "p1", name: "Marketing" },
  { id: "k3", projectId: "p2", name: "Developer" },
  { id: "k4", projectId: "p2", name: "QA" },
  { id: "k5", projectId: "p3", name: "Aset" },
  { id: "k6", projectId: "p3", name: "Developer" },
];

export const initialTasks: Task[] = [
  { id: "t1", projectId: "p1", categoryId: "k1", title: "Desain halaman beranda", description: "Buat mockup halaman beranda untuk versi desktop dan mobile.\n\nLangkah pengerjaan:\n1. Ikuti susunan pada wireframe terlampir\n2. Gunakan oranye sebagai warna utama\n3. Tampilkan banner promo dan 8 produk terlaris\n\nHasil yang diserahkan: file PDF atau PNG mockup.", assigneeId: "u2", dueDate: "2026-12-28", status: "IN_PROGRESS", priority: "HIGH" },
  { id: "t2", projectId: "p1", categoryId: "k2", title: "Setup database produk", description: "Siapkan struktur data produk.\n\nLangkah pengerjaan:\n1. Rancang tabel produk, stok, dan kategori\n2. Isi 10 data contoh\n\nHasil yang diserahkan: diagram skema (PNG).", assigneeId: "u4", dueDate: "2026-12-22", status: "DONE", priority: "MEDIUM", result: "Skema tabel produk, stok, dan kategori sudah dibuat, berikut 10 data contohnya." },
  { id: "t3", projectId: "p1", categoryId: "k2", title: "Integrasi pembayaran", description: "Hubungkan halaman checkout dengan payment gateway.\n\nLangkah pengerjaan:\n1. Buat akun uji di payment gateway\n2. Tangani status berhasil, gagal, dan kedaluwarsa\n\nHasil yang diserahkan: tangkapan layar transaksi uji.", assigneeId: "u3", dueDate: "2026-12-23", status: "TODO", priority: "HIGH" },
  { id: "t4", projectId: "p2", categoryId: "k4", title: "Uji akurasi lokasi", description: "Pastikan absensi hanya diterima di dalam radius kantor.\n\nLangkah pengerjaan:\n1. Uji dari 3 titik di dalam radius\n2. Uji dari 3 titik di luar radius\n\nHasil yang diserahkan: dokumen hasil uji (DOCX).", assigneeId: "u4", dueDate: "2027-01-04", status: "IN_PROGRESS", priority: "MEDIUM" },
  { id: "t5", projectId: "p2", categoryId: "k3", title: "Halaman rekap bulanan", description: "Buat halaman rekap kehadiran bulanan.\n\nLangkah pengerjaan:\n1. Tampilkan tabel per karyawan\n2. Sediakan filter bulan dan tahun\n\nHasil yang diserahkan: tangkapan layar halaman.", assigneeId: "u2", dueDate: "2027-01-10", status: "TODO", priority: "LOW" },
  { id: "t6", projectId: "p3", categoryId: "k5", title: "Aset karakter utama", description: "Gambar karakter utama untuk game platformer edukasi.\n\nLangkah pengerjaan:\n1. Baca panduan karakter terlampir\n2. Buat gerakan diam, jalan, dan lompat\n3. Ukuran tiap frame 128 x 128 piksel, latar transparan\n\nHasil yang diserahkan: sprite sheet dalam format PNG.", assigneeId: "u2", dueDate: "2026-12-30", status: "TODO", priority: "MEDIUM" },
  { id: "t7", projectId: "p3", categoryId: "k6", title: "Sistem skor", description: "Buat sistem skor dan nyawa pemain.\n\nLangkah pengerjaan:\n1. Skor bertambah saat mengambil koin\n2. Nyawa berkurang saat menabrak rintangan\n\nHasil yang diserahkan: video singkat atau tangkapan layar.", assigneeId: "u4", dueDate: "2026-12-20", status: "DONE", priority: "LOW", result: "Skor bertambah saat koin diambil dan nyawa berkurang saat menabrak. Sudah diuji di dua level." },
  { id: "t8", projectId: "p1", categoryId: "k2", title: "Login dengan Google", description: "Tambahkan tombol masuk dengan Google.\n\nLangkah pengerjaan:\n1. Daftarkan aplikasi di Google Console\n2. Uji dengan akun baru dan akun lama\n\nHasil yang diserahkan: tangkapan layar alur login.", assigneeId: "u2", dueDate: "2026-12-29", status: "TODO", priority: "HIGH" },
  { id: "t9", projectId: "p1", categoryId: "k2", title: "Hitung ongkos kirim", description: "Hitung ongkos kirim otomatis di keranjang.\n\nLangkah pengerjaan:\n1. Hitung berdasarkan berat dan kota tujuan\n2. Tampilkan estimasi sampai\n\nHasil yang diserahkan: tabel contoh perhitungan.", assigneeId: "u3", dueDate: "2026-12-28", status: "TODO", priority: "MEDIUM" },
  { id: "t10", projectId: "p1", categoryId: "k2", title: "Halaman riwayat pesanan", description: "Buat halaman riwayat pesanan pembeli.\n\nLangkah pengerjaan:\n1. Urutkan dari pesanan terbaru\n2. Tampilkan status pengiriman\n\nHasil yang diserahkan: tangkapan layar halaman.", assigneeId: "u4", dueDate: "2027-01-05", status: "TODO", priority: "LOW" },
  { id: "t11", projectId: "p1", categoryId: "k2", title: "Notifikasi email pesanan", description: "Kirim email saat status pesanan berubah.\n\nLangkah pengerjaan:\n1. Siapkan template email\n2. Uji untuk status dibayar dan dikirim\n\nHasil yang diserahkan: contoh email yang diterima.", assigneeId: "u2", dueDate: "2027-01-08", status: "TODO", priority: "LOW" },
  { id: "t12", projectId: "p1", categoryId: "k2", title: "API katalog produk", description: "Sediakan data katalog produk untuk halaman depan.\n\nLangkah pengerjaan:\n1. Dukung pencarian dan filter kategori\n2. Batasi 20 produk per halaman\n\nHasil yang diserahkan: daftar endpoint dan contoh respons.", assigneeId: "u3", dueDate: "2026-12-27", status: "IN_PROGRESS", priority: "HIGH" },
  { id: "t13", projectId: "p1", categoryId: "k2", title: "Keranjang belanja", description: "Buat keranjang belanja.\n\nLangkah pengerjaan:\n1. Tambah, ubah jumlah, dan hapus barang\n2. Hitung subtotal otomatis\n\nHasil yang diserahkan: tangkapan layar keranjang.", assigneeId: "u4", dueDate: "2026-12-30", status: "IN_PROGRESS", priority: "MEDIUM" },
  { id: "t14", projectId: "p1", categoryId: "k7", title: "Uji alur checkout", description: "Uji alur pembelian dari awal sampai selesai.\n\nLangkah pengerjaan:\n1. Tulis skenario uji\n2. Catat setiap kendala\n\nHasil yang diserahkan: laporan uji (DOCX).", assigneeId: "u4", dueDate: "2027-01-06", status: "TODO", priority: "HIGH" },
  { id: "t15", projectId: "p1", categoryId: "k8", title: "Siapkan banner promo", description: "Siapkan banner promo akhir tahun.\n\nLangkah pengerjaan:\n1. Ukuran 1200 x 400 piksel\n2. Cantumkan periode promo\n\nHasil yang diserahkan: banner dalam format PNG.", assigneeId: "u3", dueDate: "2026-12-21", status: "DONE", priority: "LOW", result: "Banner 1200 x 400 sudah jadi, periode promo tercantum di bagian bawah." },
];

export const initialComments: Comment[] = [
  { id: "c1", taskId: "t1", userId: "u3", content: "Warna utamanya pakai oranye, ya.", date: "2026-12-24" },
  { id: "c2", taskId: "t1", userId: "u2", content: "Siap, draf pertama saya unggah besok.", date: "2026-12-24" },
  { id: "c3", taskId: "t6", userId: "u4", content: "Panduan dan referensinya sudah saya lampirkan. Tanyakan di sini kalau ada yang belum jelas.", date: "2026-12-24" },
];

export const initialAttachments: Attachment[] = [
  { id: "a1", taskId: "t1", userId: "u2", fileName: "wireframe-beranda.pdf", size: 482_000 },
  { id: "a2", taskId: "t6", userId: "u4", fileName: "panduan-karakter.pdf", size: 815_000 },
  { id: "a3", taskId: "t6", userId: "u4", fileName: "referensi-gaya.png", size: 364_000 },
];

export const initialLogs: Log[] = [
  { id: "l1", projectId: "p1", userId: "u2", action: "CREATE_PROJECT", description: "Membuat project Website Toko Online", date: "2026-12-20" },
  { id: "l2", projectId: "p1", userId: "u2", action: "ADD_MEMBER", description: "Menambahkan Dimas Saputra", date: "2026-12-20" },
  { id: "l3", projectId: "p1", userId: "u4", action: "UPDATE_STATUS", description: "Setup database produk menjadi Done", date: "2026-12-22" },
  { id: "l4", projectId: "p3", userId: "u4", action: "CREATE_TASK", description: "Membuat task Sistem skor", date: "2026-12-19" },
  { id: "l5", projectId: "p1", userId: "u2", action: "UPLOAD_FILE", description: "Mengunggah wireframe-beranda.pdf", date: "2026-12-24" },
];
