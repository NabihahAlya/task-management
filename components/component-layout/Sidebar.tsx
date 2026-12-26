"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderKanban, LayoutDashboard, ScrollText, Users } from "lucide-react";
import Logo from "./Logo";

const adminMenu = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Project", icon: FolderKanban },
  { href: "/users", label: "Pengguna", icon: Users },
  { href: "/logs", label: "Log", icon: ScrollText },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-x-0 bottom-0 z-30 bg-white border-t border-orange-200 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:sticky lg:inset-x-auto lg:top-0 lg:bottom-auto lg:h-screen lg:w-60 lg:shrink-0 lg:border-t-0 lg:border-r lg:p-4">
      <p className="hidden lg:block px-3 mb-6"><Logo /></p>
      <nav aria-label="Menu utama" className="grid grid-cols-4 gap-1 lg:flex lg:flex-col">
        {adminMenu.map(({ href, label, icon: Icon }) => {
          // Detail task dibuka dari project, jadi menu Project tetap menyala
          const active = pathname.startsWith(href) || (href === "/projects" && pathname.startsWith("/tasks/"));
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex flex-col items-center gap-1 lg:flex-row lg:gap-3 rounded-xl px-1 py-2 lg:px-3 lg:py-2.5 body-text font-semibold whitespace-nowrap transition ${active ? "bg-brand-orange-light text-brand-orange-dark" : "text-slate-600 hover:bg-brand-yellow-light/60"}`}>
              <Icon className="size-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
