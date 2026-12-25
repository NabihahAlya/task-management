"use client"
import { signOut } from "next-auth/react"

export default function SignOutButton() {
  return <button type="button" onClick={() => signOut()} className="btn btn-outline btn-sm">Sign Out</button>
}
