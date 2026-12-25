"use client";

import { createContext, useContext, useState } from "react";
import * as mock from "@/lib/mock-data";
import { TODAY, persona, statusLabel, type Project, type Role, type Task, type TaskStatus } from "@/lib/mock-data";
import type { ProjectInput, TaskInput } from "@/lib/validation/project";
import { useToast } from "@/components/Toast";

export interface Account { name: string; email: string; image: string | null }

// Penyimpanan sementara di memori: perubahan hilang saat halaman dimuat ulang.

const newId = () => crypto.randomUUID().slice(0, 8);

// role berasal dari akun yang login (database); datanya sendiri masih dummy
function useStore(account: Account, role: Role) {
  const toast = useToast();
  // Disimpan di sini supaya pilihan tampilan tetap saat pindah halaman
  const [projectView, setProjectView] = useState<"card" | "table">("card");
  const [allUsers, setUsers] = useState(mock.initialUsers);
  const [projects, setProjects] = useState(mock.initialProjects);
  const [categories, setCategories] = useState(mock.initialCategories);
  const [tasks, setTasks] = useState(mock.initialTasks);
  const [comments, setComments] = useState(mock.initialComments);
  const [attachments, setAttachments] = useState(mock.initialAttachments);
  const [logs, setLogs] = useState(mock.initialLogs);

  const meId = persona[role];
  // Pengguna contoh yang sedang dipakai tampil dengan nama dan foto akun yang login
  const users = allUsers.map((u) => (u.id === meId ? { ...u, ...account } : u));
  const visibleProjects = role === "ADMIN" ? projects : projects.filter((p) => p.memberIds.includes(meId));
  const visibleIds = new Set(visibleProjects.map((p) => p.id));

  const done = (title: string) => toast({ type: "success", title });
  const fail = (title: string) => toast({ type: "error", title });
  const log = (projectId: string, action: string, description: string) =>
    setLogs((list) => [{ id: newId(), projectId, userId: meId, action, description, date: TODAY }, ...list]);
  const userName = (id: string) => users.find((u) => u.id === id)?.name ?? "Belum ditentukan";
  const addAttachment = (taskId: string, projectId: string, file: File, isResult = false) => {
    setAttachments((list) => [...list, { id: newId(), taskId, userId: meId, fileName: file.name, size: file.size, isResult }]);
    log(projectId, "UPLOAD_FILE", `Mengunggah ${file.name}`);
  };

  return {
    role, projectView, setProjectView, meId, users, categories, comments, attachments, userName,
    projects: visibleProjects,
    tasks: tasks.filter((t) => visibleIds.has(t.projectId)),
    logs: logs.filter((l) => visibleIds.has(l.projectId)),
    // Mengelola anggota, nama, dan penghapusan project: hanya owner atau admin
    canManage: (project: Project) => role === "ADMIN" || project.ownerId === meId,

    saveProject(input: ProjectInput, id?: string) {
      const projectId = id ?? newId();
      setProjects((list) => id
        ? list.map((p) => (p.id === id ? { ...p, ...input } : p))
        : [{ ...input, id: projectId, ownerId: meId, memberIds: [meId], createdAt: TODAY }, ...list]);
      log(projectId, id ? "UPDATE_PROJECT" : "CREATE_PROJECT", `${id ? "Mengubah" : "Membuat"} project ${input.title}`);
      done(id ? "Project diperbarui" : "Project dibuat");
    },
    deleteProject(id: string) {
      setProjects((list) => list.filter((p) => p.id !== id));
      setTasks((list) => list.filter((t) => t.projectId !== id));
      done("Project dihapus");
    },
    addMemberByEmail(project: Project, email: string) {
      const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) return fail("Pengguna dengan email itu tidak ditemukan"), false;
      if (project.memberIds.includes(user.id)) return fail("Pengguna sudah menjadi anggota"), false;
      setProjects((list) => list.map((p) => (p.id === project.id ? { ...p, memberIds: [...p.memberIds, user.id] } : p)));
      log(project.id, "ADD_MEMBER", `Menambahkan ${user.name}`);
      done("Anggota ditambahkan");
      return true;
    },
    removeMember(projectId: string, userId: string) {
      setProjects((list) => list.map((p) => (p.id === projectId ? { ...p, memberIds: p.memberIds.filter((m) => m !== userId) } : p)));
      setTasks((list) => list.map((t) => (t.projectId === projectId && t.assigneeId === userId ? { ...t, assigneeId: "" } : t)));
      log(projectId, "REMOVE_MEMBER", `Mengeluarkan ${userName(userId)}`);
      done("Anggota dikeluarkan");
    },

    renameCategory(id: string, name: string) {
      setCategories((list) => list.map((c) => (c.id === id ? { ...c, name } : c)));
      done("Kategori diperbarui");
    },
    deleteCategory(id: string) {
      setCategories((list) => list.filter((c) => c.id !== id));
      setTasks((list) => list.filter((t) => t.categoryId !== id));
      done("Kategori dihapus");
    },

    saveTask(input: TaskInput, id?: string, file?: File) {
      // Kategori yang belum ada di project ini dibuat otomatis
      const { category: name, ...fields } = input;
      let category = categories.find((c) => c.projectId === input.projectId && c.name.toLowerCase() === name.toLowerCase());
      if (!category) {
        category = { id: newId(), projectId: input.projectId, name };
        const created = category;
        setCategories((list) => [...list, created]);
      }
      // Gabungkan dengan data lama supaya catatan hasil tidak hilang saat task diubah
      const task: Task = { ...tasks.find((t) => t.id === id), ...fields, categoryId: category.id, id: id ?? newId() };
      setTasks((list) => (id ? list.map((t) => (t.id === id ? task : t)) : [...list, task]));
      log(input.projectId, id ? "UPDATE_TASK" : "CREATE_TASK", `${id ? "Mengubah" : "Membuat"} task ${input.title}`);
      if (file) addAttachment(task.id, task.projectId, file);
      done(id ? "Task diperbarui" : "Task dibuat");
    },
    deleteTask(task: Task) {
      setTasks((list) => list.filter((t) => t.id !== task.id));
      log(task.projectId, "DELETE_TASK", `Menghapus task ${task.title}`);
      done("Task dihapus");
    },
    setStatus(task: Task, status: TaskStatus) {
      setTasks((list) => list.map((t) => (t.id === task.id ? { ...t, status } : t)));
      log(task.projectId, "UPDATE_STATUS", `${task.title} menjadi ${statusLabel[status]}`);
      done(`Status menjadi ${statusLabel[status]}`);
    },

    saveResult(task: Task, result: string) {
      setTasks((list) => list.map((t) => (t.id === task.id ? { ...t, result } : t)));
      log(task.projectId, "UPDATE_RESULT", `Memperbarui catatan hasil ${task.title}`);
      done("Catatan hasil disimpan");
    },

    addComment(taskId: string, content: string) {
      setComments((list) => [...list, { id: newId(), taskId, userId: meId, content, date: TODAY }]);
    },
    editComment(id: string, content: string) {
      setComments((list) => list.map((c) => (c.id === id ? { ...c, content } : c)));
    },
    deleteComment(id: string) {
      setComments((list) => list.filter((c) => c.id !== id));
    },
    uploadAttachment(task: Task, file: File, isResult: boolean) {
      addAttachment(task.id, task.projectId, file, isResult);
      done("Lampiran ditambahkan");
    },
    renameAttachment(id: string, fileName: string) {
      setAttachments((list) => list.map((a) => (a.id === id ? { ...a, fileName } : a)));
    },
    deleteAttachment(id: string) {
      setAttachments((list) => list.filter((a) => a.id !== id));
    },

    toggleAdmin(id: string) {
      setUsers((list) => list.map((u) => (u.id === id ? { ...u, isAdmin: !u.isAdmin } : u)));
      done("Peran pengguna diperbarui");
    },
  };
}

const StoreContext = createContext<ReturnType<typeof useStore> | null>(null);

export function AppStoreProvider({ account, role, children }: { account: Account; role: Role; children: React.ReactNode }) {
  return <StoreContext.Provider value={useStore(account, role)}>{children}</StoreContext.Provider>;
}

export function useApp() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useApp harus dipakai di dalam AppStoreProvider");
  return store;
}
