-- Melengkapi permission pada database yang sudah berisi role
INSERT INTO "permissions" ("id", "name")
SELECT gen_random_uuid()::text, v.name
FROM (VALUES ('project:delete'), ('project:manage_all'), ('log:read')) AS v(name)
WHERE EXISTS (SELECT 1 FROM "roles")
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "role_permissions" ("id", "role_id", "permission_id")
SELECT gen_random_uuid()::text, r."id", p."id"
FROM (VALUES
  ('ADMIN', 'project:delete'),
  ('ADMIN', 'project:manage_all'),
  ('ADMIN', 'log:read'),
  ('MEMBER', 'project:delete')
) AS v(role, permission)
JOIN "roles" r ON r."name" = v.role
JOIN "permissions" p ON p."name" = v.permission
ON CONFLICT ("role_id", "permission_id") DO NOTHING;
