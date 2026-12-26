# TaskManagement

Aplikasi manajemen project dan tugas tim. Satu codebase Next.js untuk frontend dan backend.

**Tech stack:** Next.js (App Router) + TypeScript, PostgreSQL, Prisma 7, Auth.js (NextAuth v5), Zod, Tailwind CSS.

## Fitur

- Login email/password, Google, dan GitHub, "Ingat Saya", serta lupa password lewat email.
- Project: buat, ubah, hapus, cari, filter (sebagai owner/anggota), tampilan kartu atau tabel.
- Anggota: tambah lewat email, atau undang lewat email jika belum punya akun.
- Task per kategori dengan board To Do, In Progress, Done; cari dan filter status, penanggung jawab, kategori.
- Detail task: komentar, dokumen pendukung, catatan dan file hasil.
- Admin: dashboard ringkasan, kelola pengguna, log aktivitas.

## Halaman

| Alamat | Isi | Akses |
|---|---|---|
| `/login` | Login, daftar, lupa password | Umum |
| `/reset-password` | Buat password baru | Pemilik tautan |
| `/dashboard` | Daftar project (Member) atau ringkasan (Admin) | Login |
| `/projects` | Daftar project | Login |
| `/projects/{id}` | Task, anggota, deskripsi project | Anggota project, Admin |
| `/tasks/{id}` | Detail task | Anggota project, Admin |
| `/users`, `/logs` | Kelola pengguna, log aktivitas | Admin |
| `/api-doc` | Dokumentasi API | Umum |

## Instalasi

Butuh Node.js 20.19 ke atas dan database PostgreSQL.

```bash
git clone https://github.com/NabihahAlya/task-management.git
cd task-management
npm install
```

### 1. Setup `.env`

Salin `.env.example` menjadi `.env`, lalu isi.

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | Koneksi PostgreSQL untuk aplikasi |
| `DIRECT_URL` | Koneksi langsung untuk migrasi (boleh sama dengan `DATABASE_URL`) |
| `AUTH_SECRET` | String acak panjang (`npx auth secret`) |
| `AUTH_URL` | Alamat aplikasi, mis. `http://localhost:3000` |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | OAuth Google |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | OAuth GitHub |
| `SMTP_USER`, `SMTP_PASS` | Email reset password dan undangan (Gmail) |

Callback OAuth: `http://localhost:3000/api/auth/callback/google` dan `.../github`.

**Mengaktifkan email (Gmail):**
1. Aktifkan Verifikasi 2 Langkah di akun Google.
2. Buat App Password di https://myaccount.google.com/apppasswords.
3. Isi `SMTP_USER` dengan alamat Gmail dan `SMTP_PASS` dengan App Password tersebut.

Tanpa SMTP, aplikasi tetap jalan. Di mode dev, isi email dicetak di terminal.

### 2. Migration dan seeder

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

> Seeder **menghapus seluruh data** sebelum mengisi ulang.

### 3. Jalankan

```bash
npm run dev
```

Buka http://localhost:3000.

### 4. Pengujian

```bash
npm run lint
npm test
```

`npm test` menguji permission tiap role, urutan status, deadline, isian wajib, aturan lampiran, dan redirect ke `/login`. Tidak butuh database.

## Akun demo

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin123!` |
| Member | `nabihahalya24@example.com` | `Member123!` |
| Member | `nabihahalya01@example.com` | `Member123!` |
| Member | `rizkypratama@example.com` | `Member123!` |
| Member | `salsaramadhani@example.com` | `Member123!` |
| Member | `dimassaputra@example.com` | `Member123!` |

Seeder membuat 4 project dengan task di setiap status. Alamat `@example.com` tidak punya kotak masuk, jadi untuk mencoba email pakai alamat asli.

## Alur penggunaan

1. Pengguna mendaftar (role Member) lalu login.
2. Membuat project dan otomatis menjadi **owner**.
3. Owner menambah atau mengundang anggota lewat email.
4. Anggota project membuat task: judul, deskripsi, kategori, penanggung jawab, deadline, prioritas, dan lampiran opsional.
5. Penanggung jawab mengerjakan (To Do → In Progress → Done), mengisi catatan dan file hasil.
6. Diskusi lewat komentar. Perubahan pada project tercatat di log aktivitas.

## Arsitektur

```mermaid
flowchart LR
  UI["Komponen React<br/>(browser)"] -->|fetch| API["Route Handler<br/>app/api<br/>login + validasi"]
  Page["Halaman server<br/>app/(app)"] --> S
  API --> S["Service<br/>lib/services<br/>hak akses + logika"]
  S --> DB[("PostgreSQL<br/>via Prisma")]
  S --> F[["uploads/"]]
```

- **Membaca data:** halaman (Server Component) memanggil service langsung.
- **Mengubah data:** komponen memanggil API, API memanggil service, lalu halaman dimuat ulang.
- **Hak akses** dicek di server (service dan route), bukan hanya disembunyikan di UI.

| Folder | Isi |
|---|---|
| `app/(app)` | Halaman yang wajib login |
| `app/api` | Endpoint API |
| `app/hooks` | Hook React |
| `components/component-*` | Komponen per halaman |
| `lib/services` | Logika bisnis dan query database |
| `lib/validation` | Skema Zod, dipakai browser dan server |
| `prisma` | Skema, migrasi, seeder |
| `proxy.ts` | Redirect awal ke `/login` |
| `tests` | Pengujian otomatis |

### Alur autentikasi

1. Login email/password (password di-hash bcrypt) atau OAuth Google/GitHub.
2. Auth.js membuat sesi JWT di cookie **httpOnly**: 1 hari, atau 30 hari jika "Ingat Saya".
3. Setiap halaman dan API terproteksi membaca role terbaru dari database. Belum login diarahkan ke `/login` oleh `proxy.ts`, lalu sesi dan role diperiksa lagi di server.
4. Sesi hangus jika password diganti atau akun dihapus.

## Pembaruan data

Halaman mengambil ulang data tiap 10 detik dan saat tab dibuka lagi, jadi perubahan dari pengguna lain ikut tampil. Jika role berubah atau akun dihapus, halaman dimuat ulang. Hak akses di server berlaku seketika.

## Hak akses

| Aksi | Admin | Owner project | Anggota |
|---|:-:|:-:|:-:|
| Lihat project dan task | semua | miliknya | yang diikuti |
| Ubah/hapus project, kelola anggota | ya | ya | - |
| Tambah/ubah/hapus task, ubah status | ya | ya | ya |
| Ganti nama/hapus kategori | ya | ya | - |
| Isi catatan dan file hasil | jika penanggung jawab | jika penanggung jawab | jika penanggung jawab |
| Komentar, unduh lampiran | ya | ya | ya |
| Kelola pengguna, halaman log | ya | - | - |
| Lihat aktivitas terbaru project | ya | ya | - |

Anggota mengelola task di project yang diikutinya, tetapi tidak bisa mengubah project atau mengatur anggota.

### Role dan permission

Server memeriksa dua hal pada setiap aksi:

1. **Permission dari role**, dibaca dari tabel `role_permissions` di setiap request. Perubahan di database langsung berlaku tanpa login ulang.
2. **Hubungan dengan project**, yaitu owner atau anggota. Permission `project:read_all` dan `project:manage_all` melewati batas ini.

| Permission | Admin | Member |
|---|:-:|:-:|
| `project:create`, `read`, `update`, `delete`, `manage_members` | ya | ya, ubah/hapus/kelola hanya project miliknya |
| `project:read_all`, `project:manage_all` | ya | - |
| `task:create`, `read`, `update`, `update_status`, `delete` | ya | ya, di project yang diikuti |
| `attachment:upload`, `attachment:download`, `comment:create` | ya | ya, di project yang diikuti |
| `comment:delete` (komentar orang lain) | ya | - |
| `user:read`, `user:update_role`, `user:delete`, `log:read` | ya | - |

Daftar permission ada di `lib/permissions.ts`.

## Aturan bisnis

- Task wajib punya judul, deskripsi, penanggung jawab (anggota project), deadline (tidak boleh sebelum hari ini), dan prioritas Low/Medium/High.
- Status berurutan: To Do, In Progress, Done. Tidak bisa meloncat.
- Lampiran PDF/PNG/JPG/DOCX, maksimal 2 MB. Server memeriksa ekstensi, ukuran, dan isi awal file. Ekstensi tidak bisa diubah saat mengganti nama file.
- Penghapusan project, task, kategori, komentar, dan pengguna bersifat soft delete.

## Undangan anggota

Hanya owner atau Admin yang bisa menambah anggota.

```mermaid
sequenceDiagram
  actor O as Owner/Admin
  participant A as Aplikasi
  participant D as Database
  actor U as Orang yang diundang

  O->>A: masukkan email
  A->>D: cari akun dengan email itu
  alt sudah terdaftar
    A->>D: tambahkan sebagai anggota
    A->>U: email pemberitahuan (Nodemailer)
    A-->>O: "Anggota ditambahkan"
  else belum terdaftar
    A->>D: simpan undangan
    A->>U: email undangan (Nodemailer)
    A-->>O: tampil "Menunggu"
    U->>A: buka halaman login, lalu Google/GitHub atau Daftar
    A->>D: jadikan anggota, hapus undangan
  end
```

- Undangan bisa dibatalkan dari kartu Anggota. Mengundang ulang email yang sama mengirim email lagi.
- Tautan di email undangan memakai `AUTH_URL` dan membuka halaman Login dengan email sudah terisi. Akun baru dibuat lewat tombol Google/GitHub atau tab Daftar.
- Akun demo `@example.com` tidak dikirimi email.
- Keterbatasan: pendaftaran lewat form belum memverifikasi kepemilikan email.

## Notifikasi email

| Kejadian | Penerima |
|---|---|
| Undang email yang belum terdaftar | Email tersebut |
| Tambah anggota yang sudah terdaftar | Anggota itu |
| Task baru atau ganti penanggung jawab | Penanggung jawab (kecuali menugaskan diri sendiri) |
| Lupa password | Pemilik akun |

## ERD

```mermaid
erDiagram
  Role ||--o{ User : "dimiliki"
  Role ||--o{ RolePermission : ""
  Permission ||--o{ RolePermission : ""
  User ||--o{ Account : "OAuth"
  User ||--o{ Session : ""
  User ||--o{ Project : "owner"
  User ||--o{ ProjectMember : ""
  Project ||--o{ ProjectMember : ""
  Project ||--o{ Category : ""
  Project ||--o{ Task : ""
  Category ||--o{ Task : ""
  User |o--o{ Task : "penanggung jawab"
  Task ||--o{ Attachment : ""
  Task ||--o{ Comment : ""
  User ||--o{ Attachment : "pengunggah"
  User ||--o{ Comment : ""
  Project ||--o{ ActivityLog : ""
  User ||--o{ ActivityLog : ""
  Project ||--o{ Invitation : ""
  User ||--o{ Invitation : "pengundang"

  User { string id PK
    string email UK
    string password
    string roleId FK }
  Project { string id PK
    string title
    string ownerId FK }
  ProjectMember { string projectId FK
    string userId FK }
  Task { string id PK
    string projectId FK
    string categoryId FK
    string assigneeId FK
    enum status
    enum priority
    datetime dueDate }
  Attachment { string id PK
    string taskId FK
    string filePath
    boolean isResult }
```

Skema lengkap beserta constraint dan index ada di [`prisma/schema.prisma`](prisma/schema.prisma).

## Dokumentasi API

Jalankan aplikasi, lalu buka **`/api-doc`** (Swagger UI).

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Daftar |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/forgot-password` | Minta tautan reset |
| POST | `/api/auth/reset-password` | Ganti password |
| POST | `/api/projects` | Buat project |
| POST | `/api/projects/{id}` | Tambah atau undang anggota |
| PATCH | `/api/projects/{id}` | Ubah project atau nama kategori |
| DELETE | `/api/projects/{id}` | Hapus project, anggota (`?member=`), kategori (`?category=`), atau undangan (`?invite=`) |
| POST | `/api/tasks` | Buat task |
| GET, POST, PATCH, DELETE | `/api/tasks/{id}` | Task, komentar, lampiran |
| PATCH, DELETE | `/api/users` | Ubah role, hapus pengguna |

## Catatan deployment

- Lampiran disimpan di folder `uploads/`, jadi aplikasi perlu server dengan disk permanen (mis. VPS). Folder ini tidak ikut ke git.
- Hosting serverless (mis. Vercel) belum didukung untuk lampiran karena disknya tidak permanen. `storeFile`, `downloadFile`, dan `deleteFile` di `lib/services/task.ts` perlu diarahkan ke penyimpanan objek seperti Supabase Storage.
- Isi `AUTH_URL` dengan domain produksi, lalu daftarkan callback OAuth untuk domain tersebut.
- Jalankan `npm run build` lalu `npm start`.
