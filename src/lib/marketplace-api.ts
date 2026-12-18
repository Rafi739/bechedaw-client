import {
  listingConditions,
  listingStatuses,
  type ApiCategory,
  type ApiListing,
  type ApiListingPage,
  type ListingCondition,
  type ListingSort,
  type ListingStatus,
} from "@/types/marketplace-api";

type ApiFailureKind = "configuration" | "unavailable" | "invalid-response";

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiFailureKind };

export type ListingQuery = {
  page: number;
  pageSize: number;
  search: string;
  categoryId: string;
  condition: ListingCondition | "";
  sort: ListingSort;
};

const requestTimeoutMilliseconds = 8000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidDate(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function isSafeImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      url.username.length === 0 &&
      url.password.length === 0
    );
  } catch {
    return false;
  }
}

function isListingCondition(value: unknown): value is ListingCondition {
  return (
    typeof value === "string" &&
    listingConditions.some((condition) => condition === value)
  );
}

function isListingStatus(value: unknown): value is ListingStatus {
  return typeof value === "string" && listingStatuses.some((status) => status === value);
}

function parseCategory(value: unknown): ApiCategory | null {
  if (
    !isRecord(value) ||
    !isNonEmptyString(value._id) ||
    !isNonEmptyString(value.name) ||
    !isNonEmptyString(value.slug) ||
    typeof value.isActive !== "boolean" ||
    ("description" in value && typeof value.description !== "string") ||
    ("imageUrl" in value && typeof value.imageUrl !== "string")
  ) {
    return null;
  }

  const category: ApiCategory = {
    _id: value._id,
    name: value.name,
    slug: value.slug,
    isActive: value.isActive,
  };

  if (typeof value.description === "string") {
    category.description = value.description;
  }
  if (typeof value.imageUrl === "string") {
    category.imageUrl = value.imageUrl;
  }

  return category;
}

function parseListing(value: unknown): ApiListing | null {
  if (
    !isRecord(value) ||
    !isNonEmptyString(value._id) ||
    !isNonEmptyString(value.sellerId) ||
    !isNonEmptyString(value.title) ||
    !isNonEmptyString(value.slug) ||
    typeof value.description !== "string" ||
    !isNonEmptyString(value.categoryId) ||
    typeof value.price !== "number" ||
    !Number.isFinite(value.price) ||
    value.price < 0 ||
    !isListingCondition(value.condition) ||
    !Array.isArray(value.images) ||
    !value.images.every((image: unknown) => typeof image === "string") ||
    !isNonEmptyString(value.location) ||
    !isListingStatus(value.status) ||
    !isValidDate(value.createdAt) ||
    !isValidDate(value.updatedAt) ||
    ("averageRating" in value &&
      (typeof value.averageRating !== "number" ||
        !Number.isFinite(value.averageRating) ||
        value.averageRating < 0 ||
        value.averageRating > 5)) ||
    ("reviewCount" in value &&
      (typeof value.reviewCount !== "number" ||
        !Number.isInteger(value.reviewCount) ||
        value.reviewCount < 0))
  ) {
    return null;
  }

  const listing: ApiListing = {
    _id: value._id,
    sellerId: value.sellerId,
    title: value.title,
    slug: value.slug,
    description: value.description,
    categoryId: value.categoryId,
    price: value.price,
    condition: value.condition,
    images: value.images.filter(isSafeImageUrl),
    location: value.location,
    status: value.status,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };

  if (typeof value.averageRating === "number") {
    listing.averageRating = value.averageRating;
  }
  if (typeof value.reviewCount === "number") {
    listing.reviewCount = value.reviewCount;
  }

  return listing;
}

function getApiUrl(
  path: "/api/categories" | "/api/listings",
  parameters: URLSearchParams,
): URL | null {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!baseUrl) {
    return null;
  }

  try {
    const parsedBaseUrl = new URL(baseUrl);
    if (
      (parsedBaseUrl.protocol !== "http:" && parsedBaseUrl.protocol !== "https:") ||
      parsedBaseUrl.username.length > 0 ||
      parsedBaseUrl.password.length > 0 ||
      parsedBaseUrl.pathname !== "/" ||
      parsedBaseUrl.search.length > 0 ||
      parsedBaseUrl.hash.length > 0
    ) {
      return null;
    }

    const url = new URL(path, parsedBaseUrl.origin);
    parameters.forEach((value, key) => url.searchParams.set(key, value));
    return url;
  } catch {
    return null;
  }
}

async function requestJson(
  path: "/api/categories" | "/api/listings",
  parameters: URLSearchParams,
): Promise<ApiResult<unknown>> {
  const url = getApiUrl(path, parameters);
  if (!url) {
    return { ok: false, error: "configuration" };
  }

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(requestTimeoutMilliseconds),
    });

    if (!response.ok) {
      return { ok: false, error: "unavailable" };
    }

    try {
      const data: unknown = await response.json();
      return { ok: true, data };
    } catch {
      return { ok: false, error: "invalid-response" };
    }
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

export async function fetchCategories(): Promise<ApiResult<ApiCategory[]>> {
  const parameters = new URLSearchParams({ limit: "50" });
  const response = await requestJson("/api/categories", parameters);
  if (!response.ok) {
    return response;
  }

  if (!isRecord(response.data) || !Array.isArray(response.data.items)) {
    return { ok: false, error: "invalid-response" };
  }

  const items = response.data.items.map(parseCategory);
  if (items.some((category) => category === null)) {
    return { ok: false, error: "invalid-response" };
  }

  return { ok: true, data: items.filter((category): category is ApiCategory => category !== null) };
}

export async function fetchListings(
  query: ListingQuery,
): Promise<ApiResult<ApiListingPage>> {
  const parameters = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort,
  });
  if (query.search) {
    parameters.set("search", query.search);
  }
  if (query.categoryId) {
    parameters.set("categoryId", query.categoryId);
  }
  if (query.condition) {
    parameters.set("condition", query.condition);
  }

  const response = await requestJson("/api/listings", parameters);
  if (!response.ok) {
    return response;
  }

  if (
    !isRecord(response.data) ||
    !Array.isArray(response.data.items) ||
    !isRecord(response.data.pagination)
  ) {
    return { ok: false, error: "invalid-response" };
  }

  const pagination = response.data.pagination;
  if (
    typeof pagination.page !== "number" ||
    !Number.isSafeInteger(pagination.page) ||
    pagination.page < 1 ||
    typeof pagination.pageSize !== "number" ||
    !Number.isSafeInteger(pagination.pageSize) ||
    pagination.pageSize < 1 ||
    pagination.pageSize > 100 ||
    typeof pagination.totalItems !== "number" ||
    !Number.isSafeInteger(pagination.totalItems) ||
    pagination.totalItems < 0 ||
    typeof pagination.totalPages !== "number" ||
    !Number.isSafeInteger(pagination.totalPages) ||
    pagination.totalPages < 0
  ) {
    return { ok: false, error: "invalid-response" };
  }

  const expectedTotalPages = Math.ceil(
    pagination.totalItems / pagination.pageSize,
  );
  if (
    pagination.page !== query.page ||
    pagination.pageSize !== query.pageSize ||
    pagination.totalPages !== expectedTotalPages
  ) {
    return { ok: false, error: "invalid-response" };
  }

  const items = response.data.items.map(parseListing);
  if (
    items.length > pagination.pageSize ||
    items.length > pagination.totalItems ||
    items.some((listing) => listing === null)
  ) {
    return { ok: false, error: "invalid-response" };
  }

  return {
    ok: true,
    data: {
      items: items.filter((listing): listing is ApiListing => listing !== null),
      pagination: {
        page: pagination.page,
        pageSize: pagination.pageSize,
        totalItems: pagination.totalItems,
        totalPages: pagination.totalPages,
      },
    },
  };
}
