import { Suspense } from "react";
import MainLayout from "@/components/component-layout/MainLayout";
import { requireUser, ROLE } from "@/lib/services/session";
import Loading from "./loading";

// Semua halaman di dalam (app) wajib login
async function Protected({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const account = { name: user.name, email: user.email, image: user.image };

  return <MainLayout account={account} isAdmin={user.role === ROLE.ADMIN}>{children}</MainLayout>;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<div className="page-container max-w-none"><Loading /></div>}>
      <Protected>{children}</Protected>
    </Suspense>
  );
}
