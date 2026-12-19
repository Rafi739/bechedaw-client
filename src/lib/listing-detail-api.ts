import type { ApiListing } from "@/types/marketplace-api";

export type ListingDetailResult =
  | { ok: true; listing: ApiListing }
  | { ok: false };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function fetchListingById(
  id: string,
): Promise<ListingDetailResult> {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return { ok: false };
  }

  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!baseUrl) {
    return { ok: false };
  }

  try {
    const origin = new URL(baseUrl);
    if (origin.protocol !== "https:" && origin.protocol !== "http:") {
      return { ok: false };
    }

    const url = new URL(
      `/api/listings/${encodeURIComponent(id)}`,
      origin.origin,
    );

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 30 },
    });

    if (!response.ok) {
      return { ok: false };
    }

    const data: unknown = await response.json();

    if (!isRecord(data) || !isRecord(data.item)) {
      return { ok: false };
    }

    const item = data.item;

    if (
      typeof item._id !== "string" ||
      typeof item.title !== "string" ||
      typeof item.description !== "string" ||
      typeof item.price !== "number" ||
      !Number.isFinite(item.price) ||
      typeof item.condition !== "string" ||
      typeof item.location !== "string" ||
      typeof item.status !== "string" ||
      typeof item.sellerId !== "string" ||
      !Array.isArray(item.images) ||
      typeof item.createdAt !== "string" ||
      typeof item.updatedAt !== "string"
    ) {
      return { ok: false };
    }

    const allowedConditions = ["new", "like-new", "good", "fair", "poor"];
    const allowedStatuses = [
      "draft",
      "active",
      "rejected",
      "sold",
      "archived",
    ];

    if (
      !allowedConditions.includes(item.condition) ||
      !allowedStatuses.includes(item.status) ||
      !Number.isFinite(Date.parse(item.createdAt)) ||
      !Number.isFinite(Date.parse(item.updatedAt))
    ) {
      return { ok: false };
    }

    const images = item.images.filter(
      (image: unknown): image is string => {
        if (typeof image !== "string") return false;

        try {
          const parsed = new URL(image);
          return (
            (parsed.protocol === "https:" || parsed.protocol === "http:") &&
            !parsed.username &&
            !parsed.password
          );
        } catch {
          return false;
        }
      },
    );

    const listing: ApiListing = {
      _id: item._id,
      sellerId: item.sellerId,
      title: item.title,
      slug: typeof item.slug === "string" ? item.slug : item._id,
      description: item.description,
      categoryId:
        typeof item.categoryId === "string" ? item.categoryId : "",
      price: item.price,
      condition: item.condition as ApiListing["condition"],
      images,
      location: item.location,
      status: item.status as ApiListing["status"],
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };

    if (typeof item.averageRating === "number") {
      listing.averageRating = item.averageRating;
    }

    if (typeof item.reviewCount === "number") {
      listing.reviewCount = item.reviewCount;
    }

    return { ok: true, listing };
  } catch {
    return { ok: false };
  }
}
