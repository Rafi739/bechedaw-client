import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SellerDashboard } from "@/components/seller-dashboard/seller-dashboard";

export const metadata: Metadata = {
  title: "Seller Dashboard | Bechedaw",
  description: "Manage your Bechedaw listings and customer orders.",
};

export default function SellerDashboardPage() {
  return (
    <>
      <SiteHeader />
      <SellerDashboard />
    </>
  );
}
