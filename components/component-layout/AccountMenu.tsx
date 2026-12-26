"use client";

import { ChevronDown } from "lucide-react";
import useDismissableMenu from "@/app/hooks/useDismissableMenu";
import SignOutButton from "@/components/component-auth/SignOutButton";
import Avatar from "@/components/component-shared/Avatar";

export interface Account { name: string; email: string; image: string | null }

export default function AccountMenu({ account }: { account: Account }) {
  const ref = useDismissableMenu();

  return (
    <details ref={ref} className="relative min-w-0">
      <summary className="flex items-center gap-2 cursor-pointer list-none rounded-full p-1 hover:bg-brand-yellow-light/60">
        <Avatar name={account.name} image={account.image} className="size-10 shrink-0" />
        <span className="block min-w-0 truncate body-text font-semibold text-brand-dark">{account.name}</span>
        <ChevronDown className="hidden min-[360px]:block size-4 shrink-0 text-slate-400" />
      </summary>
      <div className="card absolute right-0 z-20 mt-2 w-60 space-y-3 p-4 shadow-xl">
        <div>
          <p className="sm:hidden body-text font-bold text-brand-dark">{account.name}</p>
          <p className="body-sm text-slate-500 break-all">{account.email}</p>
        </div>
        <SignOutButton />
      </div>
    </details>
  );
}
