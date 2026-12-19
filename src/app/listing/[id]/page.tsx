import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { ListingImage } from "@/components/marketplace/listing-image";
import { BuyNowButton } from "@/components/checkout/buy-now-button";
import { fetchListingById } from "@/lib/listing-detail-api";
import type { ListingCondition } from "@/types/marketplace-api";

type ListingPageProps = {
  params: Promise<{ id: string }>;
};

const priceFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

const conditionLabels: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like new",
  good: "Good",
  fair: "Fair",
  poor: "Poor",
};

async function ListingDetailsContent({ params }: ListingPageProps) {
  const { id } = await params;
  const result = await fetchListingById(id);

  if (!result.ok) {
    return (
      <div className="listing-details-message">
        <h1>Listing not available</h1>
        <p>This listing could not be found or is temporarily unavailable.</p>
        <Link href="/">Back to marketplace</Link>
      </div>
    );
  }

  const listing = result.listing;

  return (
    <article className="listing-details-layout">
      <div className="listing-details-gallery">
        {listing.images.length > 0 ? (
          listing.images.map((image, index) => (
            <div
              className="listing-details-image"
              key={`${image}-${index}`}
            >
              <ListingImage
                src={image}
                alt={`${listing.title} - image ${index + 1}`}
              />
            </div>
          ))
        ) : (
          <div className="listing-details-no-image">
            No images available
          </div>
        )}
      </div>

      <section className="listing-details-information">
        <p className="product-category">Marketplace listing</p>
        <h1>{listing.title}</h1>
        <p className="listing-details-price">
          {priceFormatter.format(listing.price)}
        </p>

        <div className="listing-details-facts">
          <p>
            <strong>Condition:</strong>{" "}
            {conditionLabels[listing.condition]}
          </p>
          <p>
            <strong>Location:</strong> {listing.location}
          </p>
          <p>
            <strong>Status:</strong> {listing.status.replace("-", " ")}
          </p>
          <p>
            <strong>Listed:</strong>{" "}
            {new Date(listing.createdAt).toLocaleDateString("en-BD", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        <div className="listing-details-description">
          <h2>Description</h2>
          <p>{listing.description || "No description provided."}</p>
        </div>

        {listing.status === "active" ? (
          <BuyNowButton listingId={listing._id} />
        ) : (
          <p className="listing-details-unavailable">
            This listing is not currently available for purchase.
          </p>
        )}
      </section>
    </article>
  );
}

export default function ListingDetailsPage({ params }: ListingPageProps) {
  return (
    <>
      <SiteHeader />
      <main className="listing-details-page">
        <Link className="listing-back-link" href="/">
          Back to marketplace
        </Link>

        <Suspense
          fallback={
            <div className="listing-details-message">
              <p>Loading listing details...</p>
            </div>
          }
        >
          <ListingDetailsContent params={params} />
        </Suspense>
      </main>
    </>
  );
}
