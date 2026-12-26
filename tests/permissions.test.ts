import assert from "node:assert/strict";
import { test } from "node:test";
import { can, DEFAULT_ROLE_PERMISSIONS, PERMISSIONS } from "@/lib/permissions";

const admin = { permissions: DEFAULT_ROLE_PERMISSIONS.ADMIN };
const member = { permissions: DEFAULT_ROLE_PERMISSIONS.MEMBER };

test("Admin punya semua permission", () => {
  for (const name of PERMISSIONS) assert.ok(can(admin, name), name);
});

test("Member mengelola project dan task, tetapi tidak punya akses Admin", () => {
  for (const name of ["project:create", "project:delete", "task:create", "task:update_status", "attachment:download"] as const) assert.ok(can(member, name), name);
  for (const name of ["user:read", "user:update_role", "user:delete", "log:read", "project:read_all", "project:manage_all", "comment:delete"] as const) assert.ok(!can(member, name), name);
});

test("tanpa role tidak punya permission", () => {
  assert.ok(!can({ permissions: [] }, "project:read"));
});
