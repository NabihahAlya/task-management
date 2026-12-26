import { redirect } from "next/navigation";

// Halaman ini hanya mengalihkan, jadi tidak perlu dicek "instant navigation" oleh Next.js
export const instant = false;

export default function Home() {
  redirect("/login");
}
