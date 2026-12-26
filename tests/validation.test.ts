import assert from "node:assert/strict";
import { test } from "node:test";
import { allowedStatuses, checkAttachment, taskSchema } from "@/lib/validation/project";

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toLocaleDateString("en-CA");
const task = { title: "Desain beranda", description: "Buat desain", projectId: "p1", category: "UI", assigneeId: "u1", dueDate: day(1), priority: "LOW", status: "TODO" };
const isValid = (changes: object, savedDueDate?: string) => taskSchema(savedDueDate).safeParse({ ...task, ...changes }).success;

test("status hanya pindah satu langkah", () => {
  assert.deepEqual(allowedStatuses("TODO"), ["TODO", "IN_PROGRESS"]);
  assert.deepEqual(allowedStatuses("IN_PROGRESS"), ["TODO", "IN_PROGRESS", "DONE"]);
  assert.deepEqual(allowedStatuses("DONE"), ["IN_PROGRESS", "DONE"]);
});

test("deadline harus tanggal yang sah dan tidak sebelum hari ini", () => {
  assert.ok(isValid({}));
  assert.ok(isValid({ dueDate: day(0) }));
  for (const dueDate of ["", "zzzz", "2099-02-31", day(-1)]) assert.ok(!isValid({ dueDate }), dueDate);
});

test("deadline lama boleh dipertahankan saat mengubah task", () => {
  assert.ok(isValid({ dueDate: day(-5) }, day(-5)));
  assert.ok(!isValid({ dueDate: day(-4) }, day(-5)));
});

test("isian wajib dan prioritas divalidasi", () => {
  for (const changes of [{ title: "" }, { description: "" }, { assigneeId: "" }, { priority: "URGENT" }]) assert.ok(!isValid(changes));
});

test("lampiran dibatasi tipe dan ukurannya", () => {
  const limit = 2 * 1024 * 1024;
  const file = (name: string, size = 10) => new File([new Uint8Array(size)], name);
  for (const name of ["a.pdf", "a.PNG", "a.jpg", "a.jpeg", "a.docx"]) assert.equal(checkAttachment(file(name)), null);
  assert.equal(checkAttachment(file("a.pdf", limit)), null);
  assert.ok(checkAttachment(file("a.pdf", limit + 1)));
  assert.ok(checkAttachment(file("a.exe")));
});
