import Link from "next/link";
import AccountMenu, { type Account } from "./AccountMenu";
import Logo from "./Logo";


export default function Navbar({ account, showLogo = false }: { account: Account; showLogo?: boolean }) {
  return (
    <header className={`sticky top-0 z-30 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-2.5 bg-white border-b border-orange-200 ${showLogo ? "" : "lg:justify-end"}`}>
      {/* Admin di desktop sudah punya logo di sidebar */}
      <Link href="/dashboard" aria-label="Beranda" className={showLogo ? "" : "lg:hidden"}><Logo /></Link>
      <AccountMenu account={account} />
    </header>
  );
}
