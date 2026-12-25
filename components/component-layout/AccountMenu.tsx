"use client";

import { ChevronDown } from "lucide-react";
import useDismissableMenu from "@/app/hooks/useDismissableMenu";
import SignOutButton from "@/components/component-auth/SignOutButton";
import Avatar from "@/components/component-shared/Avatar";
import type { Account } from "@/components/component-shared/DummyDataStore";

export default function AccountMenu({ account }: { account: Account }) {
  const ref = useDismissableMenu();

  return (
    <details ref={ref} className="relative">
      <summary className="flex items-center gap-2 cursor-pointer list-none rounded-full p-1 hover:bg-brand-yellow-light/60">
        <Avatar name={account.name} image={account.image} className="size-10" />
        <span className="hidden sm:block body-text font-semibold text-brand-dark">{account.name}</span>
        <ChevronDown className="hidden sm:block size-4 text-slate-400" />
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
