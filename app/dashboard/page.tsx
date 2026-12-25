
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { auth } from "@/auth"
import SignOutButton from "@/components/component-auth/SignOutButton"

async function DashboardContent() {
  const session = await auth()
  if (!session) redirect("/")
  return <SignOutButton />
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>Memuat...</p>}>
      <DashboardContent />
    </Suspense>
  )
}