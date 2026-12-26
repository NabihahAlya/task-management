import Link from "next/link";
import { Suspense } from "react";
import ProjectDetail from "@/components/component-project/ProjectDetail";
import EmptyState from "@/components/component-shared/EmptyState";
import { getProjectDetail } from "@/lib/services/project";
import { requireUser } from "@/lib/services/session";
import Loading from "../../loading";

async function Content({ params }: Pick<PageProps<"/projects/[id]">, "params">) {
  const user = await requireUser();
  const project = await getProjectDetail(user, (await params).id);
  if (!project) return <EmptyState>Project tidak ditemukan atau Anda tidak punya akses. <Link href="/dashboard" className="font-bold text-brand-navy underline">Kembali</Link></EmptyState>;
  return <ProjectDetail project={project} />;
}

export default function Page({ params }: PageProps<"/projects/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}
