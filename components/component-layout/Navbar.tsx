import Link from "next/link";
import type { Account } from "@/components/component-shared/DummyDataStore";
import AccountMenu from "./AccountMenu";
import Logo from "./Logo";
import RolePreview from "./RolePreview";


export default function Navbar({ account, showLogo = false }: { account: Account; showLogo?: boolean }) {
  return (
    <header className={`sticky top-0 z-30 flex items-center gap-3 px-4 sm:px-6 lg:px-8 py-2.5 bg-white border-b border-orange-200 ${showLogo ? "justify-between" : "justify-end"}`}>
      {showLogo && <Link href="/dashboard" aria-label="Beranda"><Logo /></Link>}
      <div className="flex items-center gap-2 sm:gap-3">
        <RolePreview />
        <AccountMenu account={account} />
      </div>
    </header>
  );
}
