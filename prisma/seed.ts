import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, TaskPriority, TaskStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

// Helper agar due_date selalu di masa depan
function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function main() {
  console.log("Mulai seeding database...");

  // 1. Bersihkan data lama agar seed aman dijalankan ulang 
  await prisma.activityLog.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.category.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();

  // 2. Seed Roles
  const adminRole = await prisma.role.create({
    data: { name: "ADMIN" },
  });

  const memberRole = await prisma.role.create({
    data: { name: "MEMBER" },
  });

  // 3. Seed Permissions
  const permissionNames = [
    // User management (khusus Admin)
    "user:read",
    "user:update_role",
    "user:delete",
    // Project management
    "project:create",
    "project:read",
    "project:read_all",
    "project:update",
    "project:delete",
    "project:manage_members",
    // Task management
    "task:create",
    "task:read",
    "task:update",
    "task:update_status",
    "task:delete",
    // Attachment & Comment
    "attachment:upload",
    "attachment:download",
    "comment:create",
    "comment:delete",
  ];

  const permissions = await Promise.all(
    permissionNames.map((name) => prisma.permission.create({ data: { name } }))
  );

  const permMap = new Map(permissions.map((p) => [p.name, p.id]));

  await prisma.rolePermission.createMany({
    data: permissions.map((p) => ({
      roleId: adminRole.id,
      permissionId: p.id,
    })),
  });

  const memberPermissionNames = [
    "project:create",
    "project:read",
    "project:update",
    "project:manage_members",
    "task:create",
    "task:read",
    "task:update",
    "task:update_status",
    "task:delete",
    "attachment:upload",
    "attachment:download",
    "comment:create",
  ];

  await prisma.rolePermission.createMany({
    data: memberPermissionNames.map((name) => ({
      roleId: memberRole.id,
      permissionId: permMap.get(name)!,
    })),
  });

  // 4. Seed Users
  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
  const memberPasswordHash = await bcrypt.hash("Member123!", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@example.com",
      password: adminPasswordHash,
      roleId: adminRole.id,
      emailVerified: new Date(),
    },
  });

  const member1 = await prisma.user.create({
    data: {
      name: "Nabihah Alya",
      email: "nabihahalya24@example.com",
      password: memberPasswordHash,
      roleId: memberRole.id,
      emailVerified: new Date(),
    },
  });

  const member2 = await prisma.user.create({
    data: {
      name: "Nalya",
      email: "nabihahalya01@example.com",
      password: memberPasswordHash,
      roleId: memberRole.id,
      emailVerified: new Date(),
    },
  });

  const member3 = await prisma.user.create({
    data: {
      name: "Rizky Pratama",
      email: "rizkypratama@example.com",
      password: memberPasswordHash,
      roleId: memberRole.id,
      emailVerified: new Date(),
    },
  });

  const member4 = await prisma.user.create({
    data: {
      name: "Salsa Ramadhani",
      email: "salsaramadhani@example.com",
      password: memberPasswordHash,
      roleId: memberRole.id,
      emailVerified: new Date(),
    },
  });

  const member5 = await prisma.user.create({
    data: {
      name: "Dimas Saputra",
      email: "dimassaputra@example.com",
      password: memberPasswordHash,
      roleId: memberRole.id,
      emailVerified: new Date(),
    },
  });

  // 5. Seed Projects, Members, Categories & Tasks
  const projectsData = [
    {
      title: "Project Nolla Big Data",
      description:
        "Modul latihan adaptif Nolla untuk siswa SD dan SMP.\n\nArahan:\n1. Catat kendala di komentar task\n2. Sertakan tautan hasil di catatan pekerjaan\n\nReferensi:\n- Brief project: https://example.com/nolla/brief\n- Kurikulum: https://example.com/nolla/kurikulum",
      ownerId: member1.id,
      memberIds: [member1.id, member2.id, member3.id],
      categories: [
        {
          name: "Team Developer",
          tasks: [
            {
              title: "Setup Arsitektur Backend API",
              result: "Sudah selesai dan diuji. Hasilnya: https://example.com/hasil/1",
              description: "Menyiapkan struktur REST API dan koneksi database untuk modul latihan adaptif Nolla.",
              status: TaskStatus.DONE,
              priority: TaskPriority.HIGH,
              assigneeId: member1.id,
              dueDate: daysFromNow(3),
            },
            {
              title: "Integrasi Autentikasi User & Session",
              description: "Menghubungkan sistem login siswa dan guru dengan cookie httpOnly.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.HIGH,
              assigneeId: member2.id,
              dueDate: daysFromNow(5),
            },
            {
              title: "Buat Halaman Dashboard Statistik Siswa",
              description: "Menampilkan grafik perkembangan nilai latihan matematika per topik.",
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              assigneeId: member3.id,
              dueDate: daysFromNow(8),
            },
            {
              title: "Optimasi Query Riwayat Jawaban",
              description: "Menambahkan indexing pada tabel log pengerjaan soal untuk mempercepat filter.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.LOW,
              assigneeId: member1.id,
              dueDate: daysFromNow(10),
            },
          ],
        },
        {
          name: "Team Testing",
          tasks: [
            {
              title: "Buat Skenario UAT Fitur Kuis",
              result: "Sudah selesai dan diuji. Hasilnya: https://example.com/hasil/2",
              description: "Menyusun daftar test case untuk alur mulai kuis hingga tampil pembahasan.",
              status: TaskStatus.DONE,
              priority: TaskPriority.MEDIUM,
              assigneeId: member2.id,
              dueDate: daysFromNow(4),
            },
            {
              title: "Uji Coba Validasi Input Form Soal",
              description: "Memastikan input kosong atau format rumus salah ditangani dengan pesan error jelas.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.HIGH,
              assigneeId: member3.id,
              dueDate: daysFromNow(6),
            },
            {
              title: "Load Testing 30 Siswa Bersamaan",
              description: "Simulasi akses serentak dalam satu kelas untuk memantau latency server.",
              status: TaskStatus.TODO,
              priority: TaskPriority.HIGH,
              assigneeId: member1.id,
              dueDate: daysFromNow(9),
            },
          ],
        },
        {
          name: "Team Generate Soal",
          tasks: [
            {
              title: "Kurasi Bank Soal Matematika SD",
              result: "Sudah selesai dan diuji. Hasilnya: https://example.com/hasil/3",
              description: "Mengelompokkan soal pecahan dan bangun datar sesuai kurikulum SIBI.",
              status: TaskStatus.DONE,
              priority: TaskPriority.MEDIUM,
              assigneeId: member2.id,
              dueDate: daysFromNow(2),
            },
            {
              title: "Susun Template Prompt Soal SMP",
              description: "Membuat format prompt terstruktur untuk materi aljabar dan statistika dasar.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.HIGH,
              assigneeId: member3.id,
              dueDate: daysFromNow(7),
            },
            {
              title: "Verifikasi Kunci Jawaban & Pembahasan",
              description: "Mengecek ulang akurasi langkah penyelesaian pada batch soal pertama.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.HIGH,
              assigneeId: member1.id,
              dueDate: daysFromNow(11),
            },
            {
              title: "Export Dataset Soal ke Format JSON",
              description: "Standarisasi output bank soal agar siap di-import ke database utama.",
              status: TaskStatus.TODO,
              priority: TaskPriority.LOW,
              assigneeId: member2.id,
              dueDate: daysFromNow(14),
            },
          ],
        },
        {
          name: "Team AI Eng",
          tasks: [
            {
              title: "Riset Skema Adaptive Difficulty",
              result: "Sudah selesai dan diuji. Hasilnya: https://example.com/hasil/4",
              description: "Menentukan bobot kenaikan/penurunan tingkat kesulitan berdasarkan skor siswa.",
              status: TaskStatus.DONE,
              priority: TaskPriority.HIGH,
              assigneeId: member3.id,
              dueDate: daysFromNow(3),
            },
            {
              title: "Integrasi Gemini API untuk Generator Soal",
              description: "Membuat service wrapper dengan retry logic dan validasi output JSON.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.HIGH,
              assigneeId: member1.id,
              dueDate: daysFromNow(6),
            },
            {
              title: "Evaluasi Akurasi Output Model",
              description: "Mengukur persentase soal valid yang tidak mengandung halusinasi rumus.",
              status: TaskStatus.TODO,
              priority: TaskPriority.HIGH,
              assigneeId: member2.id,
              dueDate: daysFromNow(12),
            },
            {
              title: "Implementasi Caching Respons AI",
              description: "Menyimpan soal yang sudah di-generate agar hemat kuota pemanggilan API.",
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              assigneeId: member3.id,
              dueDate: daysFromNow(15),
            },
          ],
        },
      ],
    },
    {
      title: "Project Sistem Informasi Kepegawaian",
      description:
        "Aplikasi pengelolaan data pegawai, cuti, dan absensi.\n\nArahan:\n1. Ikuti desain yang sudah disepakati\n2. Uji setiap endpoint sebelum ditandai Done\n\nReferensi:\n- Dokumen kebutuhan: https://example.com/kepegawaian/kebutuhan\n- Desain antarmuka: https://example.com/kepegawaian/desain",
      ownerId: member2.id,
      memberIds: [member2.id, member4.id, member5.id],
      categories: [
        {
          name: "Team Backend",
          tasks: [
            {
              title: "Desain Skema Database Pegawai & Jabatan",
              result: "Sudah selesai dan diuji. Hasilnya: https://example.com/hasil/5",
              description: "Membuat relasi tabel pegawai, divisi, riwayat jabatan, dan absensi.",
              status: TaskStatus.DONE,
              priority: TaskPriority.HIGH,
              assigneeId: member2.id,
              dueDate: daysFromNow(4),
            },
            {
              title: "Buat Endpoint CRUD Data Pegawai",
              description: "Implementasi GET, POST, PATCH, dan soft delete untuk data induk pegawai.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.HIGH,
              assigneeId: member4.id,
              dueDate: daysFromNow(7),
            },
            {
              title: "Endpoint Pengajuan Cuti & Approval",
              description: "Menambahkan logika persetujuan cuti berjenjang oleh atasan/admin.",
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              assigneeId: member5.id,
              dueDate: daysFromNow(10),
            },
            {
              title: "Export Rekap Absensi Bulanan",
              description: "Menyediakan endpoint download laporan kehadiran pegawai dalam format CSV/PDF.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.LOW,
              assigneeId: member2.id,
              dueDate: daysFromNow(13),
            },
          ],
        },
        {
          name: "Team Frontend",
          tasks: [
            {
              title: "Buat Layout Sidebar & Navbar Admin",
              result: "Sudah selesai dan diuji. Hasilnya: https://example.com/hasil/6",
              description: "Menyiapkan kerangka navigasi responsif untuk dashboard kepegawaian.",
              status: TaskStatus.DONE,
              priority: TaskPriority.MEDIUM,
              assigneeId: member4.id,
              dueDate: daysFromNow(5),
            },
            {
              title: "Implementasi Tabel Daftar Pegawai",
              description: "Menambahkan fitur pencarian nama, filter divisi, dan pagination.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.HIGH,
              assigneeId: member5.id,
              dueDate: daysFromNow(8),
            },
            {
              title: "Buat Form Tambah & Edit Profil Pegawai",
              description: "Integrasi validasi Zod di client-side dan notifikasi toast saat berhasil simpan.",
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              assigneeId: member2.id,
              dueDate: daysFromNow(12),
            },
          ],
        },
      ],
    },
    {
      title: "Project Game",
      description:
        "Game platformer 2D dengan karakter dan level buatan tim.\n\nArahan:\n1. Gaya gambar cerah dan ramah anak\n2. Uji kontrol keyboard di setiap level\n\nReferensi:\n- Game design document: https://example.com/game/gdd\n- Papan referensi visual: https://example.com/game/referensi",
      ownerId: member3.id,
      memberIds: [member3.id, member1.id, member4.id],
      categories: [
        {
          name: "Tim Artist",
          tasks: [
            {
              title: "Desain Konsep Karakter Utama",
              result: "Sudah selesai dan diuji. Hasilnya: https://example.com/hasil/7",
              description: "Membuat sketsa dan color palette untuk karakter pemain dan NPC.",
              status: TaskStatus.DONE,
              priority: TaskPriority.HIGH,
              assigneeId: member3.id,
              dueDate: daysFromNow(3),
            },
            {
              title: "Pembuatan Sprite Sheet Animasi Lari",
              description: "Menyiapkan 8 frame animasi idle, walk, dan jump dalam format PNG transparan.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.MEDIUM,
              assigneeId: member1.id,
              dueDate: daysFromNow(9),
            },
            {
              title: "Desain Tileset Environment Level 1",
              description: "Membuat aset latar belakang hutan, tanah, dan rintangan platform.",
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              assigneeId: member4.id,
              dueDate: daysFromNow(14),
            },
          ],
        },
        {
          name: "Tim Developer",
          tasks: [
            {
              title: "Setup Game Loop & Input Controller",
              result: "Sudah selesai dan diuji. Hasilnya: https://example.com/hasil/8",
              description: "Mengatur pergerakan karakter menggunakan keyboard dan deteksi tombol lompat.",
              status: TaskStatus.DONE,
              priority: TaskPriority.HIGH,
              assigneeId: member3.id,
              dueDate: daysFromNow(2),
            },
            {
              title: "Implementasi Collision Detection",
              description: "Menangani tabrakan karakter dengan platform, koin, dan musuh.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.HIGH,
              assigneeId: member1.id,
              dueDate: daysFromNow(6),
            },
            {
              title: "Sistem Skor & Nyawa Pemain",
              description: "Menampilkan HUD skor dan indikator HP di sudut layar permainan.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.MEDIUM,
              assigneeId: member4.id,
              dueDate: daysFromNow(8),
            },
            {
              title: "Integrasi Efek Suara & Musik Latar",
              description: "Menambahkan audio controller saat lompat, ambil koin, dan game over.",
              status: TaskStatus.TODO,
              priority: TaskPriority.LOW,
              assigneeId: member3.id,
              dueDate: daysFromNow(11),
            },
            {
              title: "Buat Halaman Main Menu & Pause",
              description: "Navigasi start game, pengaturan volume, dan tombol restart level.",
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              assigneeId: member1.id,
              dueDate: daysFromNow(15),
            },
          ],
        },
      ],
    },
    {
      title: "Project Website Company Profile",
      description:
        "Website profil perusahaan berisi layanan, portofolio, dan kontak.\n\nArahan:\n1. Tampilan harus responsif\n2. Konten diperiksa dulu sebelum dipublikasikan\n\nReferensi:\n- Brief: https://example.com/profile/brief\n- Contoh konten: https://example.com/profile/konten",
      ownerId: admin.id,
      memberIds: [admin.id, member5.id, member2.id],
      categories: [
        {
          name: "Team Desain",
          tasks: [
            {
              title: "Buat Wireframe Halaman Utama",
              result: "Sudah selesai dan diuji. Hasilnya: https://example.com/hasil/9",
              description: "Menyusun tata letak hero, layanan, portofolio, dan footer.",
              status: TaskStatus.DONE,
              priority: TaskPriority.HIGH,
              assigneeId: member5.id,
              dueDate: daysFromNow(3),
            },
            {
              title: "Tentukan Palet Warna & Tipografi",
              description: "Membuat panduan gaya yang dipakai di seluruh halaman website.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.MEDIUM,
              assigneeId: member2.id,
              dueDate: daysFromNow(7),
            },
          ],
        },
        {
          name: "Team Konten",
          tasks: [
            {
              title: "Tulis Teks Halaman Tentang Kami",
              description: "Menyusun sejarah singkat, visi, dan misi perusahaan.",
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              assigneeId: member5.id,
              dueDate: daysFromNow(9),
            },
            {
              title: "Kumpulkan Foto Portofolio",
              description: "Memilih dan mengompres foto hasil kerja untuk galeri.",
              status: TaskStatus.TODO,
              priority: TaskPriority.LOW,
              assigneeId: member2.id,
              dueDate: daysFromNow(12),
            },
          ],
        },
      ],
    },
  ];

  for (const projData of projectsData) {
    const project = await prisma.project.create({
      data: {
        title: projData.title,
        description: projData.description,
        ownerId: projData.ownerId,
      },
    });

    // Daftarkan anggota ke tabel pivot project_members
    await prisma.projectMember.createMany({
      data: projData.memberIds.map((userId) => ({
        projectId: project.id,
        userId,
      })),
    });

    // Catat log pembuatan project
    await prisma.activityLog.create({
      data: {
        projectId: project.id,
        userId: projData.ownerId,
        action: "CREATE_PROJECT",
        description: `Membuat project "${project.title}"`,
      },
    });

    // Buat kategori dan task di dalamnya
    for (const catData of projData.categories) {
      const category = await prisma.category.create({
        data: {
          projectId: project.id,
          name: catData.name,
        },
      });

      for (const taskData of catData.tasks) {
        await prisma.task.create({
          data: {
            projectId: project.id,
            categoryId: category.id,
            assigneeId: taskData.assigneeId,
            title: taskData.title,
            description: taskData.description,
            result: "result" in taskData ? taskData.result : null,
            status: taskData.status,
            priority: taskData.priority,
            dueDate: taskData.dueDate,
          },
        });
      }
    }
  }

  console.log("Seeding selesai!");
  console.log("Akun Demo:");
  console.log("- Admin   : admin@example.com | Admin123!");
  console.log("- Member 1: nabihahalya24@example.com | Member123!");
  console.log("- Member 2: nabihahalya01@example.com | Member123!");
  console.log("- Member 3: rizkypratama@example.com | Member123!");
  console.log("- Member 4: salsaramadhani@example.com | Member123!");
  console.log("- Member 5: dimassaputra@example.com | Member123!");
}

main()
  .catch((e) => {
    console.error("Gagal menjalankan seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });