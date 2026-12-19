import type { ApiListing, ListingStatus } from "@/types/marketplace-api";

export type SellerOrderStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "delivered";

export type SellerPaymentStatus =
  | "unpaid"
  | "paid"
  | "requires_review";

export type SellerOrder = {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listingSnapshot: {
    title: string;
    price: number;
    image?: string;
  };
  quantity: 1;
  totalAmount: number;
  status: SellerOrderStatus;
  paymentStatus?: SellerPaymentStatus;
  createdAt: string;
  updatedAt: string;
};

export type SellerPage<T> = {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

type ListingQuery = {
  page?: number;
  pageSize?: number;
  status?: ListingStatus;
};

type OrderQuery = {
  page?: number;
  pageSize?: number;
  status?: SellerOrderStatus;
};

async function request<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    let message = "Unable to load dashboard data.";

    try {
      const body = (await response.json()) as {
        message?: string;
        error?: string;
      };
      message = body.message ?? body.error ?? message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
}

function buildQuery(
  values: Record<string, string | number | undefined>,
) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }

  return params.toString();
}

export function getSellerListings(
  query: ListingQuery = {},
): Promise<SellerPage<ApiListing>> {
  const search = buildQuery({
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 8,
    status: query.status,
  });

  return request<SellerPage<ApiListing>>(
    `/api/listings/mine?${search}`,
  );
}

export function getSellerOrders(
  query: OrderQuery = {},
): Promise<SellerPage<SellerOrder>> {
  const search = buildQuery({
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 8,
    status: query.status,
  });

  return request<SellerPage<SellerOrder>>(
    `/api/seller/orders?${search}`,
  );
}
