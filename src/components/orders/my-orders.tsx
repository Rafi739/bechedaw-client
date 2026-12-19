"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "delivered";

type PaymentStatus = "unpaid" | "paid" | "requires_review";

type BuyerOrder = {
  _id: string;
  listingId: string;
  listingSnapshot: {
    title: string;
    price: number;
    image?: string;
  };
  quantity: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
  createdAt: string;
  updatedAt: string;
};

type OrdersResponse = {
  items?: BuyerOrder[];
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

const money = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

const statusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  rejected: "Rejected",
  cancelled: "Cancelled",
  delivered: "Delivered",
};

const paymentLabels: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  requires_review: "Under review",
};

function isOrder(value: unknown): value is BuyerOrder {
  if (typeof value !== "object" || value === null) return false;

  const item = value as Record<string, unknown>;
  const snapshot = item.listingSnapshot;

  if (typeof snapshot !== "object" || snapshot === null) return false;

  const listing = snapshot as Record<string, unknown>;

  return (
    typeof item._id === "string" &&
    typeof item.listingId === "string" &&
    typeof listing.title === "string" &&
    typeof listing.price === "number" &&
    typeof item.quantity === "number" &&
    typeof item.totalAmount === "number" &&
    ["pending", "confirmed", "rejected", "cancelled", "delivered"].includes(
      String(item.status),
    ) &&
    typeof item.createdAt === "string" &&
    Number.isFinite(Date.parse(item.createdAt))
  );
}

export function MyOrders() {
  const { data: session, isPending } = authClient.useSession();

  const role = (
    session?.user as { role?: string } | undefined
  )?.role;

  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orders/my?page=1&pageSize=50", {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      });

      let data: OrdersResponse = {};

      try {
        data = (await response.json()) as OrdersResponse;
      } catch {
        // Handle non-JSON API errors below.
      }

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Could not load your orders.",
        );
      }

      if (!Array.isArray(data.items) || !data.items.every(isOrder)) {
        throw new Error("The server returned an unexpected orders response.");
      }

      setOrders(data.items);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while loading orders.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user || role !== "buyer") {
      return;
    }

    void Promise.resolve().then(() => loadOrders());
  }, [isPending, session?.user, role, loadOrders]);

  async function cancelOrder(orderId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    setBusyId(orderId);
    setError("");

    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(orderId)}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({}),
          signal: AbortSignal.timeout(15000),
        },
      );

      let data: OrdersResponse = {};

      try {
        data = (await response.json()) as OrdersResponse;
      } catch {
        // Handle non-JSON API errors below.
      }

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Could not cancel this order.",
        );
      }

      await loadOrders();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while cancelling the order.",
      );
    } finally {
      setBusyId("");
    }
  }

  if (isPending) {
    return (
      <div className="orders-message">
        <p>Checking your account...</p>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="orders-message">
        <h2>Login required</h2>
        <p>Please log in to view your orders.</p>
        <Link className="button orders-primary-button" href="/login">
          Log in
        </Link>
      </div>
    );
  }

  if (role !== "buyer") {
    return (
      <div className="orders-message">
        <h2>Buyer account required</h2>
        <p>This page is available to buyer accounts.</p>
        <Link href="/">Back to marketplace</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="orders-message">
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <section className="orders-content">
      <div className="orders-heading">
        <div>
          <p className="product-category">Your purchases</p>
          <h1>My Orders</h1>
          <p className="orders-muted">
            Track your purchases and check their latest status.
          </p>
        </div>

        <button
          className="button orders-secondary-button"
          type="button"
          onClick={() => void loadOrders()}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="orders-error" role="alert">
          {error}
        </div>
      )}

      {!error && orders.length === 0 ? (
        <div className="orders-message">
          <h2>No orders yet</h2>
          <p>Your purchases will appear here after you place an order.</p>
          <Link className="button orders-primary-button" href="/">
            Explore marketplace
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const canCancel =
              order.status === "pending" &&
              (order.paymentStatus === undefined ||
                order.paymentStatus === "unpaid");

            return (
              <article className="order-card" key={order._id}>
                <div className="order-card-main">
                  <div className="order-card-title">
                    <h2>{order.listingSnapshot.title}</h2>
                    <span className={`order-status order-status-${order.status}`}>
                      {statusLabels[order.status]}
                    </span>
                  </div>

                  <p className="orders-muted">
                    Order ID: <span className="order-id">{order._id}</span>
                  </p>

                  <div className="order-card-facts">
                    <p>
                      <strong>Quantity:</strong> {order.quantity}
                    </p>
                    <p>
                      <strong>Order total:</strong>{" "}
                      {money.format(order.totalAmount)}
                    </p>
                    <p>
                      <strong>Payment:</strong>{" "}
                      {order.paymentStatus
                        ? paymentLabels[order.paymentStatus]
                        : "Unpaid"}
                    </p>
                    <p>
                      <strong>Ordered:</strong>{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-BD", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="order-card-actions">
                  <Link
                    className="orders-secondary-button"
                    href={`/listing/${encodeURIComponent(order.listingId)}`}
                  >
                    View listing
                  </Link>

                  {canCancel && (
                    <button
                      className="orders-cancel-button"
                      type="button"
                      disabled={busyId === order._id}
                      onClick={() => void cancelOrder(order._id)}
                    >
                      {busyId === order._id ? "Cancelling..." : "Cancel order"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
