import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import MainLayout from "@/components/component-layout/MainLayout";
import { AppStoreProvider } from "@/components/component-shared/DummyDataStore";
import Loading from "./loading";

// Semua halaman di dalam (app) wajib login
async function Protected({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/");

  const account = {
    name: session.user?.name ?? session.user?.email ?? "Pengguna",
    email: session.user?.email ?? "",
    image: session.user?.image ?? null,
  };

  return (
    <AppStoreProvider account={account}>
      <MainLayout account={account}>{children}</MainLayout>
    </AppStoreProvider>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<Loading />}>
      <Protected>{children}</Protected>
    </Suspense>
  );
}
