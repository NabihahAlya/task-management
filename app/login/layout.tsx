import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/lib/services/session";

async function GuestOnly() {
  if (await getUser()) redirect("/dashboard");
  return null;
}

export default function LoginLayout({ children }: LayoutProps<"/login">) {
  return (
    <>
      <Suspense fallback={null}>
        <GuestOnly />
      </Suspense>
      {children}
    </>
  );
}
