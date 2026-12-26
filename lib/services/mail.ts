import nodemailer from "nodemailer";

// Kirim email lewat SMTP Gmail. SMTP_PASS adalah App Password Google.
export const appUrl = () => process.env.AUTH_URL ?? "http://localhost:3000";
export const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const emailButton = (link: string, label: string) =>
  `<p><a href="${link}" style="display:inline-block;background:#f97316;color:#fff;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:bold">${label}</a></p>`;
export async function sendMail(message: { to: string; subject: string; text: string; html: string }) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS?.replace(/\s/g, "");

  if (!user || !pass) {
    if (process.env.NODE_ENV === "production") console.warn("SMTP_USER / SMTP_PASS belum diisi, email tidak terkirim");
    else console.log(`\n[DEV] Email untuk ${message.to}:\n${message.text}\n`);
    return false;
  }

  await nodemailer.createTransport({ service: "gmail", auth: { user, pass } }).sendMail({ from: `"TaskManagement" <${user}>`, ...message });
  return true;
}
