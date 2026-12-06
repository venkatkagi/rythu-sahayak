import type { Metadata } from "next";
import { AdminFarmersClient } from "@/components/admin/AdminFarmersClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isServerAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Farmer Management | Rythu Sahayak Admin",
  description: "View registered farmers, preliminary scheme matches, and demo SMS history.",
};

export default async function AdminFarmersPage() {
  const authenticated = await isServerAdminAuthenticated();

  if (!authenticated) {
    return <AdminLoginForm />;
  }

  return <AdminFarmersClient />;
}
