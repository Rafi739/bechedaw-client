"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import type { ApiListing } from "@/types/marketplace-api";

type CheckoutFormProps = {
  listing: ApiListing;
};

type ApiResponse = {
  item?: {
    _id?: string;
    id?: string;
    redirectUrl?: string;
  };
  message?: string;
  error?: string;
};

const priceFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

async function readResponse(response: Response): Promise<ApiResponse> {
  try {
    const data: unknown = await response.json();

    if (typeof data === "object" && data !== null) {
      return data as ApiResponse;
    }
  } catch {
    // The API may return an empty or invalid response.
  }

  return {};
}

export function CheckoutForm({ listing }: CheckoutFormProps) {
  const { data: session, isPending } = authClient.useSession();

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [country, setCountry] = useState("Bangladesh");

  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const role = (
    session?.user as { role?: string } | undefined
  )?.role;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      let currentOrderId = orderId;

      // Create the order only once during this checkout session.
      if (!currentOrderId) {
        const orderResponse = await fetch("/api/orders", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            listingId: listing._id,
          }),
          signal: AbortSignal.timeout(15000),
        });

        const orderData = await readResponse(orderResponse);

        if (!orderResponse.ok) {
          throw new Error(
            orderData.message ||
            orderData.error ||
            "Could not create your order. Please try again.",
          );
        }

        currentOrderId =
          orderData.item?._id || orderData.item?.id || "";

        if (!currentOrderId) {
          throw new Error("The server did not return a valid order ID.");
        }

        setOrderId(currentOrderId);
      }

      // The backend calculates the amount from the order.
      const paymentResponse = await fetch("/api/payments/initialize", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          orderId: currentOrderId,
          phone: phone.trim(),
          address: address.trim(),
          ...(address2.trim() ? { address2: address2.trim() } : {}),
          city: city.trim(),
          postcode: postcode.trim(),
          country: country.trim(),
        }),
        signal: AbortSignal.timeout(20000),
      });

      const paymentData = await readResponse(paymentResponse);

      if (!paymentResponse.ok) {
        throw new Error(
          paymentData.message ||
          paymentData.error ||
          "Payment initialization failed. Your order may already exist. You can retry payment.",
        );
      }

      const redirectUrl = paymentData.item?.redirectUrl;

      if (
        typeof redirectUrl !== "string" ||
        !/^https?:\/\//i.test(redirectUrl)
      ) {
        throw new Error("The payment provider did not return a valid redirect URL.");
      }

      window.location.assign(redirectUrl);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isPending) {
    return <p>Checking your account...</p>;
  }

  if (!session?.user) {
    return (
      <div className="checkout-access-message">
        <h2>Login required</h2>
        <p>Please log in before placing an order.</p>
        <Link className="button checkout-buy-button" href="/login">
          Log in
        </Link>
      </div>
    );
  }

  if (role !== "buyer") {
    return (
      <div className="checkout-access-message">
        <h2>Buyer account required</h2>
        <p>Only registered buyers can place orders.</p>
        <Link href="/">Back to marketplace</Link>
      </div>
    );
  }

  return (
    <div className="checkout-layout">
      <section className="checkout-form-card">
        <h2>Delivery information</h2>
        <p className="checkout-muted">
          Enter your contact and delivery details.
        </p>

        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="checkout-field">
            <label htmlFor="checkout-phone">Phone number</label>
            <input
              id="checkout-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+8801XXXXXXXXX"
              minLength={7}
              maxLength={20}
              required
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="checkout-address">Street address</label>
            <textarea
              id="checkout-address"
              autoComplete="street-address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="House, road, area..."
              minLength={8}
              maxLength={500}
              required
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="checkout-address2">
              Additional address (optional)
            </label>
            <input
              id="checkout-address2"
              value={address2}
              onChange={(event) => setAddress2(event.target.value)}
              maxLength={50}
              placeholder="Apartment, floor, etc."
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="checkout-city">City</label>
            <input
              id="checkout-city"
              autoComplete="address-level2"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              maxLength={50}
              required
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="checkout-postcode">Postcode</label>
            <input
              id="checkout-postcode"
              autoComplete="postal-code"
              value={postcode}
              onChange={(event) => setPostcode(event.target.value)}
              minLength={2}
              maxLength={30}
              required
            />
          </div>

          <div className="checkout-field">
            <label htmlFor="checkout-country">Country</label>
            <input
              id="checkout-country"
              autoComplete="country-name"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              maxLength={50}
              required
            />
          </div>

          {error && (
            <p className="checkout-error" role="alert">
              {error}
            </p>
          )}

          {orderId && (
            <p className="checkout-hint" role="status">
              Your order has been created. Retrying will initialize payment
              for the same order.
            </p>
          )}

          <button
            className="button checkout-buy-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Processing..."
              : orderId
                ? "Retry payment"
                : "Continue to payment"}
          </button>
        </form>
      </section>

      <aside className="checkout-summary">
        <h2>Order summary</h2>
        <p className="checkout-summary-title">{listing.title}</p>
        <p className="checkout-summary-price">
          {priceFormatter.format(listing.price)}
        </p>
        <p className="checkout-muted">
          Final payment amount is calculated and verified by the server.
        </p>
      </aside>
    </div>
  );
}
