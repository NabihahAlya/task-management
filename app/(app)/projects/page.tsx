import { Suspense } from "react";
import ProjectList from "@/components/component-project/ProjectList";
import { getProjects } from "@/lib/services/project";
import { requireUser, ROLE } from "@/lib/services/session";
import Loading from "../loading";

async function Content() {
  const user = await requireUser();
  const projects = await getProjects(user);
  return <ProjectList projects={projects} isAdmin={user.role === ROLE.ADMIN} />;
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}
