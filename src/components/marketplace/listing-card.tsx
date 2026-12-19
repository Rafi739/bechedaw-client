import Link from "next/link";
import type {
  ApiListing,
  ListingCondition,
} from "@/types/marketplace-api";
import { ListingImage } from "@/components/marketplace/listing-image";

type ListingCardProps = {
  listing: ApiListing;
  categoryName: string;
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

export function ListingCard({ listing, categoryName }: ListingCardProps) {
  const image = listing.images[0];

  return (
    <article className="product-card">
      <ListingImage
        key={image ?? listing._id}
        src={image}
        alt={listing.title}
      />
      <div className="product-details">
        <p className="product-category">{categoryName}</p>
        <div className="product-title-row">
          <h3>{listing.title}</h3>
          <span className="product-price">
            {priceFormatter.format(listing.price)}
          </span>
        </div>
        <p className="listing-meta">
          <span>{conditionLabels[listing.condition]}</span>
          <span aria-hidden="true">|</span>
          <span>{listing.location}</span>
        </p>
        {listing.averageRating !== undefined && (
          <p
            className="listing-rating"
            aria-label={`Average rating ${listing.averageRating.toFixed(1)} out of 5${
              listing.reviewCount === undefined
                ? ""
                : ` from ${listing.reviewCount} reviews`
            }`}
          >
            <span aria-hidden="true">Rating:</span>{" "}
            {listing.averageRating.toFixed(1)}
            {listing.reviewCount === undefined ? "" : ` (${listing.reviewCount})`}
          </p>
        )}
        <Link
          className="listing-details-link"
          href={`/listing/${listing._id}`}
        >
          View details
        </Link>
      </div>
    </article>
  );
}
