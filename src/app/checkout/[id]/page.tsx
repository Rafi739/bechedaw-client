import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { fetchListingById } from "@/lib/listing-detail-api";

type CheckoutPageProps = {
  params: Promise<{ id: string }>;
};

async function CheckoutContent({ params }: CheckoutPageProps) {
  const { id } = await params;
  const result = await fetchListingById(id);

  if (!result.ok || result.listing.status !== "active") {
    return (
      <div className="checkout-access-message">
        <h1>Listing unavailable</h1>
        <p>This listing is no longer available for purchase.</p>
        <Link href="/">Back to marketplace</Link>
      </div>
    );
  }

  return (
    <>
      <Link className="listing-back-link" href={`/listing/${result.listing._id}`}>
        Back to listing
      </Link>
      <h1 className="checkout-page-title">Checkout</h1>
      <CheckoutForm listing={result.listing} />
    </>
  );
}

export default function CheckoutPage({ params }: CheckoutPageProps) {
  return (
    <>
      <SiteHeader />
      <main className="checkout-page">
        <Suspense
          fallback={
            <div className="checkout-access-message">
              Loading checkout...
            </div>
          }
        >
          <CheckoutContent params={params} />
        </Suspense>
      </main>
    </>
  );
}
