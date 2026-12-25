import { Suspense } from "react";
import LogList from "@/components/component-logs/LogList";
import { requireAdmin } from "@/lib/services/session";
import Loading from "../loading";

async function Content() {
  await requireAdmin();
  return <LogList />;
}

// Suspense: kerangka loading langsung tampil saat menu diklik, sementara role dicek di server
export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}
