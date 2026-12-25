import { Suspense } from "react";
import AdminDashboard from "@/components/component-dashboard/AdminDashboard";
import ProjectList from "@/components/component-project/ProjectList";
import { requireUser } from "@/lib/services/session";
import Loading from "../loading";

async function Content() {
  const { role } = await requireUser();
  return role === "ADMIN" ? <AdminDashboard /> : <ProjectList />;
}

// Suspense: kerangka loading langsung tampil saat menu diklik, sementara role dicek di server
export default function DashboardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}
