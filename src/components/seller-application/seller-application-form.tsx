"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  getMySellerApplications,
  submitSellerApplication,
  type SellerApplication,
  type SellerApplicationInput,
} from "@/lib/seller-application-api";

const initialForm: SellerApplicationInput = {
  fullName: "",
  phone: "",
  address: "",
  reason: "",
};

export function SellerApplicationForm() {
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();

  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [form, setForm] = useState(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const userRole = (
    session?.user as { role?: string } | undefined
  )?.role;

  const userId = session?.user?.id;

  useEffect(() => {
    if (isSessionPending || !userId) return;

    let active = true;

    async function loadApplications() {
      try {
        const items = await getMySellerApplications();

        if (active) {
          setApplications(items);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your application.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadApplications();

    return () => {
      active = false;
    };
  }, [isSessionPending, userId]);

  const pendingApplication = applications.find(
    (application) => application.status === "pending",
  );

  const approvedApplication = applications.find(
    (application) => application.status === "approved",
  );

  const latestApplication = applications[0];

  function updateField(
    field: keyof SellerApplicationInput,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (form.reason.trim().length < 20) {
      setError("Please write at least 20 characters about your reason.");
      return;
    }

    setIsSubmitting(true);

    try {
      await submitSellerApplication({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        reason: form.reason.trim(),
      });

      const updatedApplications = await getMySellerApplications();
      setApplications(updatedApplications);
      setForm(initialForm);
      setSuccess("Your seller application has been submitted.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit your application.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSessionPending || (Boolean(session?.user) && isLoading)) {
    return (
      <main className="seller-page">
        <div className="seller-card">
          <p className="seller-muted">Loading your application...</p>
        </div>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="seller-page">
        <section className="seller-card">
          <p className="eyebrow">SELL WITH BECHEDAW</p>
          <h1>Become a seller</h1>
          <p className="auth-description">
            Please log in to apply for a seller account.
          </p>
          <Link className="button button-primary seller-action" href="/login">
            Log in to continue
          </Link>
        </section>
      </main>
    );
  }

  if (userRole === "seller" || approvedApplication) {
    return (
      <main className="seller-page">
        <section className="seller-card">
          <p className="eyebrow">SELLER ACCOUNT</p>
          <h1>You are a seller!</h1>
          <p className="seller-muted">
            Your seller application has been approved. You can now use your
            seller account.
          </p>
          <span className="seller-status seller-status-approved">
            Approved
          </span>
          <Link className="auth-back-link" href="/">
            Back to marketplace
          </Link>
        </section>
      </main>
    );
  }

  if (pendingApplication) {
    return (
      <main className="seller-page">
        <section className="seller-card">
          <p className="eyebrow">APPLICATION STATUS</p>
          <h1>Your application is under review</h1>
          <p className="auth-description">
            Thank you for applying. Our team will review your information.
            You cannot submit another application while this one is pending.
          </p>
          <span className="seller-status seller-status-pending">
            Pending review
          </span>
          <Link className="auth-back-link" href="/">
            Back to marketplace
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="seller-page">
      <section className="seller-card">
        <p className="eyebrow">SELL WITH BECHEDAW</p>
        <h1>Become a seller</h1>
        <p className="auth-description">
          Tell us a little about yourself. Submit an application to start
          selling on Bechedaw.
        </p>

        {latestApplication?.status === "rejected" && (
          <div className="seller-notice">
            Your previous application was not approved. You can submit a
            new application with updated information.
          </div>
        )}

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="seller-success" role="status">
            {success}
          </p>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="seller-full-name">Full name</label>
            <input
              id="seller-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              minLength={2}
              maxLength={120}
              required
              value={form.fullName}
              onChange={(event) =>
                updateField("fullName", event.target.value)
              }
              placeholder="Enter your full name"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="seller-phone">Phone number</label>
            <input
              id="seller-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              minLength={7}
              maxLength={24}
              required
              value={form.phone}
              onChange={(event) =>
                updateField("phone", event.target.value)
              }
              placeholder="01XXXXXXXXX"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="seller-address">Address</label>
            <textarea
              id="seller-address"
              name="address"
              minLength={8}
              maxLength={500}
              required
              value={form.address}
              onChange={(event) =>
                updateField("address", event.target.value)
              }
              placeholder="Enter your full address"
              rows={3}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="seller-reason">
              Why do you want to become a seller?
            </label>
            <textarea
              id="seller-reason"
              name="reason"
              minLength={20}
              maxLength={2000}
              required
              value={form.reason}
              onChange={(event) =>
                updateField("reason", event.target.value)
              }
              placeholder="Tell us about what you want to sell..."
              rows={5}
            />
            <span className="seller-character-count">
              {form.reason.length}/2000 characters
            </span>
          </div>

          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit application"}
          </button>
        </form>

        <Link className="auth-back-link" href="/">
          Back to marketplace
        </Link>
      </section>
    </main>
  );
}

