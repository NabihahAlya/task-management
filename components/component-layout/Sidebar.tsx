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
    <aside className="bg-white border-b lg:border-b-0 lg:border-r border-orange-200 lg:w-60 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen p-4">
      <p className="hidden lg:block px-3 mb-6"><Logo /></p>
      <nav aria-label="Menu utama" className="flex lg:flex-col gap-1 overflow-x-auto hide-scrollbar">
        {adminMenu.map(({ href, label, icon: Icon }) => {
          // Detail task dibuka dari project, jadi menu Project tetap menyala
          const active = pathname.startsWith(href) || (href === "/projects" && pathname.startsWith("/tasks/"));
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 body-text font-semibold whitespace-nowrap transition ${active ? "bg-brand-orange-light text-brand-orange-dark" : "text-slate-600 hover:bg-brand-yellow-light/60"}`}>
              <Icon className="size-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
