import Link from "next/link";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata = {
  title: "Create an account | Bechedaw",
  description: "Join Bechedaw and discover pre-loved finds.",
};

export default function SignupPage() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand auth-brand" href="/" aria-label="Bechedaw home">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>bechedaw</span>
          <span className="brand-period" aria-hidden="true">.</span>
        </Link>

        <p className="eyebrow">JOIN THE COMMUNITY</p>
        <h1>Create your account</h1>
        <p className="auth-description">
          Find good things, give them a second life, and become part of
          a more thoughtful marketplace.
        </p>

        <SignupForm />

        <Link className="auth-back-link" href="/">
          Back to marketplace
        </Link>
      </section>
    </main>
  );
}

