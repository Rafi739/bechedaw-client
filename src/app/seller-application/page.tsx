import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SellerApplicationForm } from "@/components/seller-application/seller-application-form";

export const metadata: Metadata = {
  title: "Become a Seller | Bechedaw",
  description: "Apply to become a seller on Bechedaw.",
};

export default function SellerApplicationPage() {
  return (
    <>
      <SiteHeader />
      <SellerApplicationForm />
    </>
  );
}
