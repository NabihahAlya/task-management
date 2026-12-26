"use client";

import useAutoRefresh from "@/app/hooks/useAutoRefresh";
import { DialogProvider } from "@/components/component-shared/Dialog";
import type { Account } from "./AccountMenu";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export default function MainLayout({ account, isAdmin, children }: { account: Account; isAdmin: boolean; children: React.ReactNode }) {
  useAutoRefresh(isAdmin);

  return (
    <div className={isAdmin ? "min-h-screen pb-20 lg:pb-0 lg:flex" : "min-h-screen"}>
      {isAdmin && <Sidebar />}
      <div className="flex-1 min-w-0 [--nav-h:4.3125rem]">
        <Navbar account={account} showLogo={!isAdmin} />
        <main className="app-main page-container max-w-none">
          <DialogProvider>{children}</DialogProvider>
        </main>
      </div>
    </div>
  );
}
