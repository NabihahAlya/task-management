import Link from "next/link";
import { Suspense } from "react";
import EmptyState from "@/components/component-shared/EmptyState";
import TaskDetail from "@/components/component-task/TaskDetail";
import { requireUser } from "@/lib/services/session";
import { getTask } from "@/lib/services/task";
import Loading from "../../loading";

async function Content({ params }: Pick<PageProps<"/tasks/[id]">, "params">) {
  const user = await requireUser();
  const task = await getTask(user, (await params).id);
  if (!task) return <EmptyState>Task tidak ditemukan atau Anda tidak punya akses. <Link href="/dashboard" className="font-bold text-brand-navy underline">Kembali</Link></EmptyState>;
  return <TaskDetail task={task} />;
}

export default function Page({ params }: PageProps<"/tasks/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}
