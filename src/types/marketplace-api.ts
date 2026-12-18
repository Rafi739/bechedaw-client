export const listingConditions = [
  "new",
  "like-new",
  "good",
  "fair",
  "poor",
] as const;

export type ListingCondition = (typeof listingConditions)[number];

export const listingStatuses = [
  "draft",
  "active",
  "rejected",
  "sold",
  "archived",
] as const;

export type ListingStatus = (typeof listingStatuses)[number];

export const listingSorts = ["newest", "price-asc", "price-desc"] as const;

export type ListingSort = (typeof listingSorts)[number];

export type ApiCategory = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  isActive: boolean;
};

export type ApiListing = {
  _id: string;
  sellerId: string;
  title: string;
  slug: string;
  description: string;
  categoryId: string;
  price: number;
  condition: ListingCondition;
  images: string[];
  location: string;
  status: ListingStatus;
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
  updatedAt: string;
};

export type ApiListingPage = {
  items: ApiListing[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};
