import { z } from "zod";

const email = z.string({ error: "Email wajib diisi" }).trim().toLowerCase().min(1, "Email wajib diisi").max(254, "Email terlalu panjang").pipe(z.email("Format email tidak valid"));

const newPassword = z
  .string({ error: "Password wajib diisi" })
  .min(1, { error: "Password wajib diisi", abort: true })
  .min(8, "Password minimal 8 karakter")
  .regex(/[A-Za-z]/, "Password harus mengandung huruf")
  .regex(/\d/, "Password harus mengandung angka")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Password terlalu panjang");

const phone = z
  .string({ error: "Nomor telepon wajib diisi" })
  .transform((value) => value.replace(/[\s-]/g, ""))
  .pipe(
    z
      .string()
      .min(1, { error: "Nomor telepon wajib diisi", abort: true })
      .regex(/^(\+62|62|0)8\d{7,11}$/, "Nomor telepon tidak valid (contoh: 081234567890)"),
  );

// Validasi Login
export const loginSchema = z.object({
  email,
  password: z.string({ error: "Password wajib diisi" }).min(1, "Password wajib diisi"),
  rememberMe: z.boolean().default(false),
});

// Validasi Register
export const registerSchema = z
  .object({
    name: z.string({ error: "Nama lengkap wajib diisi" }).trim().min(1, { error: "Nama lengkap wajib diisi", abort: true }).min(3, "Nama lengkap minimal 3 karakter").max(100, "Nama lengkap maksimal 100 karakter"),
    email,
    phone,
    password: newPassword,
    confirmPassword: z.string({ error: "Konfirmasi password wajib diisi" }).min(1, "Konfirmasi password wajib diisi"),
    terms: z.literal(true, { error: "Anda harus menyetujui Terms of Service dan Privacy Policy" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Konfirmasi password tidak sama",
    when: ({ value }) => z.object({ password: z.string(), confirmPassword: z.string().min(1) }).safeParse(value).success,
  });

// Validasi Lupa PW
export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Tautan reset tidak sah"),
    password: newPassword,
    confirmPassword: z
      .string({ error: "Konfirmasi password wajib diisi" })
      .min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Konfirmasi password tidak sama",
    when: ({ value }) =>
      z.object({ password: z.string(), confirmPassword: z.string().min(1) }).safeParse(value).success,
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export type FieldErrors = Record<string, string[] | undefined>;

export function getFieldErrors(error: z.ZodError): FieldErrors {
  return z.flattenError(error).fieldErrors as FieldErrors;
}

// Validasi Reset PW
export async function validateBody<T extends z.ZodType>(request: Request, schema: T) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { response: Response.json({ message: "Body request harus berupa JSON" }, { status: 400 }) };
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    return {
      response: Response.json({ message: "Validasi gagal", errors: getFieldErrors(result.error) }, { status: 422 }),
    };
  }

  return { data: result.data as z.output<T> };
}

