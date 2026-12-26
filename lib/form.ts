import { ApiError } from "@/lib/services/session";

export const isForm = (request: Request) => request.headers.get("content-type")?.startsWith("multipart/form-data") ?? false;

export async function readForm(request: Request, fileField: string) {
  if (!isForm(request)) throw new ApiError("Body request harus berupa multipart/form-data", 415);

  const form = await request.formData().catch(() => {
    throw new ApiError("Isi form tidak bisa dibaca", 400);
  });
  const file = form.get(fileField);
  return { form, file: file instanceof File && file.size > 0 ? file : undefined };
}
