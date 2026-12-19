"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  getSellerListings,
  getSellerOrders,
  type SellerOrder,
  type SellerOrderStatus,
} from "@/lib/seller-dashboard-api";
import type {
  ApiListing,
  ListingStatus,
} from "@/types/marketplace-api";

type DashboardTab = "listings" | "orders";

const listingFilters: Array<{
  label: string;
  value: ListingStatus | "all";
}> = [
  { label: "All listings", value: "all" },
  { label: "Active", value: "active" },
  { label: "Pending review", value: "draft" },
  { label: "Sold", value: "sold" },
  { label: "Rejected", value: "rejected" },
  { label: "Archived", value: "archived" },
];

const orderFilters: Array<{
  label: string;
  value: SellerOrderStatus | "all";
}> = [
  { label: "All orders", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Delivered", value: "delivered" },
  { label: "Rejected", value: "rejected" },
  { label: "Cancelled", value: "cancelled" },
];

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ");
}

export function SellerDashboard() {
  const { data: session, isPending } = authClient.useSession();
  const userRole = (
    session?.user as { role?: string } | undefined
  )?.role;

  const [activeTab, setActiveTab] = useState<DashboardTab>("listings");
  const [listingStatus, setListingStatus] = useState<ListingStatus | "all">("all");
  const [orderStatus, setOrderStatus] = useState<SellerOrderStatus | "all">("all");
  const [listingPage, setListingPage] = useState(1);
  const [orderPage, setOrderPage] = useState(1);

  const [listings, setListings] = useState<ApiListing[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [listingTotal, setListingTotal] = useState(0);
  const [orderTotal, setOrderTotal] = useState(0);
  const [listingPages, setListingPages] = useState(1);
  const [orderPages, setOrderPages] = useState(1);

  const [counts, setCounts] = useState({
    active: 0,
    draft: 0,
    sold: 0,
    rejected: 0,
    archived: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending || userRole !== "seller") {
      return;
    }

    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const [
          listingResult,
          orderResult,
          activeResult,
          draftResult,
          soldResult,
          rejectedResult,
          archivedResult,
        ] = await Promise.all([
          getSellerListings({
            page: listingPage,
            pageSize: 8,
            ...(listingStatus === "all" ? {} : { status: listingStatus }),
          }),
          getSellerOrders({
            page: orderPage,
            pageSize: 8,
            ...(orderStatus === "all" ? {} : { status: orderStatus }),
          }),
          getSellerListings({ page: 1, pageSize: 1, status: "active" }),
          getSellerListings({ page: 1, pageSize: 1, status: "draft" }),
          getSellerListings({ page: 1, pageSize: 1, status: "sold" }),
          getSellerListings({ page: 1, pageSize: 1, status: "rejected" }),
          getSellerListings({ page: 1, pageSize: 1, status: "archived" }),
        ]);

        if (cancelled) {
          return;
        }

        setListings(listingResult.items);
        setListingTotal(listingResult.pagination.totalItems);
        setListingPages(Math.max(1, listingResult.pagination.totalPages));

        setOrders(orderResult.items);
        setOrderTotal(orderResult.pagination.totalItems);
        setOrderPages(Math.max(1, orderResult.pagination.totalPages));

        setCounts({
          active: activeResult.pagination.totalItems,
          draft: draftResult.pagination.totalItems,
          sold: soldResult.pagination.totalItems,
          rejected: rejectedResult.pagination.totalItems,
          archived: archivedResult.pagination.totalItems,
        });
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Something went wrong while loading your dashboard.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [
    isPending,
    userRole,
    listingPage,
    orderPage,
    listingStatus,
    orderStatus,
  ]);

  if (isPending) {
    return (
      <main className="seller-dashboard-page">
        <div className="dashboard-message">Loading your account...</div>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="seller-dashboard-page">
        <div className="dashboard-message dashboard-access-card">
          <span className="dashboard-eyebrow">Seller workspace</span>
          <h1>Log in to continue</h1>
          <p>Please log in to access your seller dashboard.</p>
          <Link className="button button-header" href="/login">
            Log in
          </Link>
        </div>
      </main>
    );
  }

  if (userRole !== "seller") {
    return (
      <main className="seller-dashboard-page">
        <div className="dashboard-message dashboard-access-card">
          <span className="dashboard-eyebrow">Seller workspace</span>
          <h1>Seller access required</h1>
          <p>This dashboard is only available to approved seller accounts.</p>
          <Link className="button button-header" href="/seller-application">
            Become a seller
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="seller-dashboard-page">
      <div className="seller-dashboard-container">
        <div className="dashboard-heading">
          <div>
            <span className="dashboard-eyebrow">Seller workspace</span>
            <h1>Welcome back, {session.user.name}</h1>
            <p>Manage your listings and keep track of customer orders.</p>
          </div>
          <Link className="button button-header" href="/">
            Explore marketplace
          </Link>
        </div>

        <section className="dashboard-stats" aria-label="Listing overview">
          <article className="dashboard-stat">
            <span>Total listings</span>
            <strong>{Object.values(counts).reduce((sum, value) => sum + value, 0)}</strong>
            <small>Across all listing statuses</small>
          </article>
          <article className="dashboard-stat">
            <span>Active listings</span>
            <strong>{counts.active}</strong>
            <small>Visible in the marketplace</small>
          </article>
          <article className="dashboard-stat">
            <span>Pending review</span>
            <strong>{counts.draft}</strong>
            <small>Waiting for moderation</small>
          </article>
          <article className="dashboard-stat">
            <span>Sold listings</span>
            <strong>{counts.sold}</strong>
            <small>Successfully sold</small>
          </article>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-tabs" role="tablist" aria-label="Dashboard sections">
            <button
              className={activeTab === "listings" ? "dashboard-tab is-active" : "dashboard-tab"}
              type="button"
              role="tab"
              aria-selected={activeTab === "listings"}
              onClick={() => setActiveTab("listings")}
            >
              My listings
            </button>
            <button
              className={activeTab === "orders" ? "dashboard-tab is-active" : "dashboard-tab"}
              type="button"
              role="tab"
              aria-selected={activeTab === "orders"}
              onClick={() => setActiveTab("orders")}
            >
              Customer orders
              <span className="dashboard-tab-count">{orderTotal}</span>
            </button>
          </div>

          {error && (
            <div className="dashboard-error" role="alert">
              <p>{error}</p>
              <button
                className="button button-outline"
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          )}

          {activeTab === "listings" && (
            <div className="dashboard-content">
              <div className="dashboard-section-heading">
                <div>
                  <h2>My listings</h2>
                  <p>{listingTotal} listing(s) found</p>
                </div>
                <Link className="button button-header" href="/">
                  Browse marketplace
                </Link>
              </div>

              <div className="dashboard-filters" aria-label="Filter listings">
                {listingFilters.map((filter) => (
                  <button
                    key={filter.value}
                    className={listingStatus === filter.value ? "dashboard-filter is-active" : "dashboard-filter"}
                    type="button"
                    onClick={() => {
                      setListingStatus(filter.value);
                      setListingPage(1);
                    }}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="dashboard-empty">Loading your listings...</div>
              ) : listings.length === 0 ? (
                <div className="dashboard-empty">
                  <h3>No listings found</h3>
                  <p>Your listings will appear here when you create them.</p>
                </div>
              ) : (
                <div className="dashboard-listing-grid">
                  {listings.map((listing) => (
                    <article className="dashboard-listing-card" key={listing._id}>
                      <div
                        className="dashboard-listing-image"
                        role="img"
                        aria-label={listing.title}
                        style={
                          listing.images[0]
                            ? { backgroundImage: `url("${listing.images[0]}")` }
                            : undefined
                        }
                      >
                        {!listing.images[0] && <span>No image</span>}
                      </div>
                      <div className="dashboard-listing-info">
                        <span className={`dashboard-status status-${listing.status}`}>
                          {statusLabel(listing.status)}
                        </span>
                        <h3>{listing.title}</h3>
                        <strong>{formatPrice(listing.price)}</strong>
                        <p>{listing.location}</p>
                        <small>Updated {formatDate(listing.updatedAt)}</small>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="dashboard-pagination">
                <span>Page {listingPage} of {listingPages}</span>
                <div>
                  <button
                    className="button button-outline"
                    type="button"
                    disabled={listingPage <= 1 || loading}
                    onClick={() => setListingPage((page) => Math.max(1, page - 1))}
                  >
                    Previous
                  </button>
                  <button
                    className="button button-outline"
                    type="button"
                    disabled={listingPage >= listingPages || loading}
                    onClick={() => setListingPage((page) => Math.min(listingPages, page + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div className="dashboard-content">
              <div className="dashboard-section-heading">
                <div>
                  <h2>Customer orders</h2>
                  <p>{orderTotal} order(s) found</p>
                </div>
              </div>

              <div className="dashboard-filters" aria-label="Filter orders">
                {orderFilters.map((filter) => (
                  <button
                    key={filter.value}
                    className={orderStatus === filter.value ? "dashboard-filter is-active" : "dashboard-filter"}
                    type="button"
                    onClick={() => {
                      setOrderStatus(filter.value);
                      setOrderPage(1);
                    }}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="dashboard-empty">Loading your orders...</div>
              ) : orders.length === 0 ? (
                <div className="dashboard-empty">
                  <h3>No orders yet</h3>
                  <p>Customer orders for your listings will appear here.</p>
                </div>
              ) : (
                <div className="dashboard-order-list">
                  {orders.map((order) => (
                    <article className="dashboard-order-card" key={order._id}>
                      <div className="dashboard-order-main">
                        <div>
                          <span className={`dashboard-status status-${order.status}`}>
                            {statusLabel(order.status)}
                          </span>
                          <h3>{order.listingSnapshot.title}</h3>
                          <p>Buyer ID: {order.buyerId}</p>
                          <small>Placed {formatDate(order.createdAt)}</small>
                        </div>
                        <div className="dashboard-order-price">
                          <strong>{formatPrice(order.totalAmount)}</strong>
                          <span>{statusLabel(order.paymentStatus ?? "unpaid")}</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="dashboard-pagination">
                <span>Page {orderPage} of {orderPages}</span>
                <div>
                  <button
                    className="button button-outline"
                    type="button"
                    disabled={orderPage <= 1 || loading}
                    onClick={() => setOrderPage((page) => Math.max(1, page - 1))}
                  >
                    Previous
                  </button>
                  <button
                    className="button button-outline"
                    type="button"
                    disabled={orderPage >= orderPages || loading}
                    onClick={() => setOrderPage((page) => Math.min(orderPages, page + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

