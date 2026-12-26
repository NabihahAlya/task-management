// Dokumentasi API (OpenAPI 3). Ditampilkan di /api-doc.

type Fields = Record<string, unknown>;

const text = { type: "string" };
const bool = { type: "boolean" };
const file = { type: "string", format: "binary", description: "PDF, PNG, JPG, atau DOCX, maksimal 2 MB" };
const status = { type: "string", enum: ["TODO", "IN_PROGRESS", "DONE"] };

const id = { name: "id", in: "path", required: true, schema: text };
const query = (name: string, description: string) => ({ name, in: "query", required: false, description, schema: text });

const object = (properties: Fields, optional: string[] = []) => ({ type: "object", properties, required: Object.keys(properties).filter((key) => !optional.includes(key)) });
const json = (properties: Fields, optional?: string[]) => ({ content: { "application/json": { schema: object(properties, optional) } } });
const form = (properties: Fields, optional?: string[]) => ({ "multipart/form-data": { schema: object(properties, optional) } });

interface Options { public?: boolean; params?: unknown[]; body?: unknown; ok?: number }

const operation = (tag: string, summary: string, { public: isPublic, params, body, ok = 200 }: Options = {}) => ({
  tags: [tag],
  summary,
  parameters: params,
  requestBody: body,
  security: isPublic ? [] : [{ session: [] }],
  responses: {
    [ok]: { description: "Berhasil: { message }" },
    ...(!isPublic && { 401: { description: "Belum login" }, 403: { description: "Tidak berhak" }, 404: { description: "Data tidak ditemukan atau tidak bisa diakses" } }),
    ...(body ? { 422: { description: "Validasi gagal" } } : {}),
  },
});

const task = { title: text, description: text, category: text, assigneeId: text, dueDate: { type: "string", format: "date" }, priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH"] }, attachment: file };

const patchFields = { status, result: text, commentId: text, content: text, fileId: text, fileName: text };
const patchTask = json(patchFields, Object.keys(patchFields)).content;

const paths = {
  "/api/auth/register": { post: operation("Auth", "Daftar akun (role Member)", { public: true, ok: 201, body: json({ name: text, email: text, phone: text, password: text, confirmPassword: text, terms: bool }) }) },
  "/api/auth/login": { post: operation("Auth", "Login email dan password, membuat cookie sesi httpOnly", { public: true, body: json({ email: text, password: text, rememberMe: bool }, ["rememberMe"]) }) },
  "/api/auth/forgot-password": { post: operation("Auth", "Kirim tautan reset password", { public: true, body: json({ email: text }) }) },
  "/api/auth/reset-password": { post: operation("Auth", "Ganti password memakai token", { public: true, body: json({ token: text, password: text, confirmPassword: text }) }) },
  "/api/projects": { post: operation("Project", "Buat project, pembuat menjadi owner", { ok: 201, body: json({ title: text, description: text }) }) },
  "/api/projects/{id}": {
    post: operation("Project", "Tambah anggota lewat email, atau kirim undangan jika belum terdaftar (owner/Admin)", { params: [id], ok: 201, body: json({ email: text }) }),
    patch: operation("Project", "Ubah project { title, description } atau nama kategori { categoryId, name } (owner/Admin)", { params: [id], body: json({ title: text, description: text, categoryId: text, name: text }, ["title", "description", "categoryId", "name"]) }),
    delete: operation("Project", "Hapus project, anggota, atau kategori (owner/Admin)", { params: [id, query("member", "ID anggota yang dikeluarkan"), query("category", "ID kategori yang dihapus"), query("invite", "ID undangan yang dibatalkan")] }),
  },
  "/api/tasks": { post: operation("Task", "Buat task (anggota project)", { ok: 201, body: { content: form({ projectId: text, ...task }, ["attachment"]) } }) },
  "/api/tasks/{id}": {
    get: operation("Task", "Unduh lampiran (anggota project)", { params: [id, query("file", "ID lampiran")] }),
    post: operation("Task", "Unggah lampiran (form) atau kirim komentar (JSON { content })", { params: [id], ok: 201, body: { content: { ...form({ file, isResult: bool }, ["isResult"]), "application/json": { schema: object({ content: text }) } } } }),
    patch: operation("Task", "Ubah task (form), atau JSON: { status } | { result } | { commentId, content } | { fileId, fileName }. Status hanya boleh pindah satu langkah.", { params: [id], body: { content: { ...form({ ...task, status }, ["attachment"]), ...patchTask } } }),
    delete: operation("Task", "Hapus task, komentar, atau lampiran", { params: [id, query("comment", "ID komentar"), query("file", "ID lampiran")] }),
  },
  "/api/users": {
    get: operation("User", "Role akun yang sedang login { isAdmin }"),
    patch: operation("User", "Ubah role (Admin)", { body: json({ id: text, isAdmin: bool }) }),
    delete: operation("User", "Hapus pengguna (Admin)", { params: [query("id", "ID pengguna")] }),
  },
};

export const getApiDocs = () => ({
  openapi: "3.0.0",
  info: {
    title: "Project Task Management API",
    version: "1.0.0",
    description: "Login dulu lewat POST /api/auth/login; cookie sesi httpOnly lalu ikut terkirim otomatis.",
  },
  components: { securitySchemes: { session: { type: "apiKey", in: "cookie", name: "authjs.session-token" } } },
  paths,
});
