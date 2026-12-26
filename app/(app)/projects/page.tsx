import { Suspense } from "react";
import ProjectList from "@/components/component-project/ProjectList";
import { getProjects } from "@/lib/services/project";
import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/services/session";
import Loading from "../loading";

async function Content() {
  const user = await requireUser();
  const projects = await getProjects(user);
  return <ProjectList projects={projects} isAdmin={can(user, "project:read_all")} />;
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}
