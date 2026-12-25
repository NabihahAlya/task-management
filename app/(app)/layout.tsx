import { Suspense } from "react";
import MainLayout from "@/components/component-layout/MainLayout";
import { AppStoreProvider } from "@/components/component-shared/DummyDataStore";
import { requireUser } from "@/lib/services/session";
import Loading from "./loading";

// Semua halaman di dalam (app) wajib login
async function Protected({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const account = { name: user.name, email: user.email, image: user.image };

  return (
    <AppStoreProvider account={account} role={user.role}>
      <MainLayout account={account}>{children}</MainLayout>
    </AppStoreProvider>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<div className="page-container max-w-none"><Loading /></div>}>
      <Protected>{children}</Protected>
    </Suspense>
  );
}
