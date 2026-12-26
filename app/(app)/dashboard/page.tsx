import { Suspense } from "react";
import AdminDashboard from "@/components/component-dashboard/AdminDashboard";
import ProjectList from "@/components/component-project/ProjectList";
import { getDashboard, getProjects } from "@/lib/services/project";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/services/session";
import Loading from "../loading";

async function Content() {
  const user = await requireUser();
  if (can(user, "project:read_all")) return <AdminDashboard {...await getDashboard(user)} />;
  return <ProjectList projects={await getProjects(user)} isAdmin={false} />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}
