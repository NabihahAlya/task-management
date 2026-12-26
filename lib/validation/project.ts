import { z } from "zod";

export const projectSchema = z.object({
  title: z.string().trim().min(1, { error: "Nama project wajib diisi", abort: true }).min(3, "Nama project minimal 3 karakter").max(100, "Nama project maksimal 100 karakter"),
  description: z.string().trim().max(2000, "Deskripsi maksimal 2000 karakter"),
});

/** `savedDueDate`: tenggat lama boleh dipertahankan saat mengubah task yang sudah lewat waktu */
export const taskSchema = (savedDueDate?: string) =>
  z.object({
    title: z.string().trim().min(3, "Judul task minimal 3 karakter").max(150, "Judul task maksimal 150 karakter"),
    description: z.string().trim().min(1, "Deskripsi wajib diisi").max(2000, "Deskripsi maksimal 2000 karakter"),
    projectId: z.string().min(1, "Pilih project"),
    category: z.string().trim().min(1, "Pilih kategori").max(50, "Kategori maksimal 50 karakter"),
    assigneeId: z.string().min(1, "Pilih penanggung jawab"),
    dueDate: z
      .string()
      .min(1, { error: "Isi deadline", abort: true })
      .pipe(z.iso.date("Format deadline tidak valid"))
      // en-CA menghasilkan format YYYY-MM-DD sesuai zona waktu pengguna
      .refine((date) => date === savedDueDate || date >= new Date().toLocaleDateString("en-CA"), "Deadline tidak boleh sebelum hari ini"),
    priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
    status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
  });

export const ATTACHMENT_ACCEPT = ".pdf,.png,.jpg,.jpeg,.docx";

/** Mengembalikan pesan kesalahan, atau null jika file boleh diunggah */
export function checkAttachment(file: File) {
  if (!/\.(pdf|png|jpe?g|docx)$/i.test(file.name)) return "Tipe file harus PDF, PNG, JPG, atau DOCX";
  if (file.size > 2 * 1024 * 1024) return "Ukuran file maksimal 2 MB";
  return null;
}

export type ProjectInput = z.infer<typeof projectSchema>;
export type TaskInput = z.infer<ReturnType<typeof taskSchema>>;

export type TaskStatus = TaskInput["status"];
export type TaskPriority = TaskInput["priority"];

export const statusLabel: Record<TaskStatus, string> = { TODO: "To Do", IN_PROGRESS: "In Progress", DONE: "Done" };
export const priorityLabel: Record<TaskPriority, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High" };
export const statuses = Object.keys(statusLabel) as TaskStatus[];
export const priorities = Object.keys(priorityLabel) as TaskPriority[];

/** Status hanya boleh pindah satu langkah, tidak boleh loncat */
export const allowedStatuses = (current: TaskStatus) =>
  statuses.filter((s) => Math.abs(statuses.indexOf(s) - statuses.indexOf(current)) <= 1);
