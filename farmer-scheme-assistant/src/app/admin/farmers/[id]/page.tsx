import type { Metadata } from "next";
import { AdminFarmerDetailClient } from "@/components/admin/AdminFarmerDetailClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isServerAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Farmer Details | Rythu Sahayak Admin",
  description: "View farmer profile, preliminary scheme matches, and demo SMS history.",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminFarmerDetailPage({ params }: PageProps) {
  const authenticated = await isServerAdminAuthenticated();

  if (!authenticated) {
    return <AdminLoginForm />;
  }

  const { id } = await params;
  return <AdminFarmerDetailClient farmerId={id} />;
}
