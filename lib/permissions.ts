export const PERMISSIONS = [
  "user:read", "user:update_role", "user:delete", "log:read",
  "project:create", "project:read", "project:read_all", "project:update", "project:delete", "project:manage_members", "project:manage_all",
  "task:create", "task:read", "task:update", "task:update_status", "task:delete",
  "attachment:upload", "attachment:download",
  "comment:create", "comment:delete",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ADMIN_ONLY: Permission[] = ["user:read", "user:update_role", "user:delete", "log:read", "project:read_all", "project:manage_all", "comment:delete"];

// Isi awal untuk seeder. Saat aplikasi berjalan, permission dibaca dari database.
export const DEFAULT_ROLE_PERMISSIONS = {
  ADMIN: [...PERMISSIONS],
  MEMBER: PERMISSIONS.filter((name) => !ADMIN_ONLY.includes(name)),
};

export const can = (user: { permissions: readonly string[] }, permission: Permission) => user.permissions.includes(permission);
