import { Suspense } from "react";
import LogList from "@/components/component-logs/LogList";
import { requirePermission } from "@/lib/services/session";
import { getLogs } from "@/lib/services/user";
import Loading from "../loading";

async function Content() {
  await requirePermission("log:read");
  return <LogList logs={await getLogs()} />;
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}
