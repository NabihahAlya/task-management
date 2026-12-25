"use client";

import { useApp, type Account } from "@/components/component-shared/DummyDataStore";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export default function MainLayout({ account, children }: { account: Account; children: React.ReactNode }) {
  const isAdmin = useApp().role === "ADMIN";

  return (
    <div className={isAdmin ? "min-h-screen lg:flex" : "min-h-screen"}>
      {isAdmin && <Sidebar />}
      <div className="flex-1 min-w-0 [--nav-h:4.3125rem]">
        <Navbar account={account} showLogo={!isAdmin} />
        <main className="app-main page-container max-w-none">{children}</main>
      </div>
    </div>
  );
}
