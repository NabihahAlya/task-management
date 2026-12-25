"use client";

import AdminDashboard from "@/components/component-dashboard/AdminDashboard";
import ProjectList from "@/components/component-project/ProjectList";
import { useApp } from "@/components/component-shared/DummyDataStore";

export default function DashboardPage() {
  const { role } = useApp();
  return role === "ADMIN" ? <AdminDashboard /> : <ProjectList />;
}
