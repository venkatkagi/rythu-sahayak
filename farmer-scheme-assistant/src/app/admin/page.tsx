import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isServerAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Review Dashboard | Rythu Sahayak",
  description:
    "Review, approve, or reject AI-discovered government scheme candidates before publication.",
};

export default async function AdminPage() {
  const authenticated = await isServerAdminAuthenticated();

  if (!authenticated) {
    return <AdminLoginForm />;
  }

  return <AdminDashboardClient />;
}
