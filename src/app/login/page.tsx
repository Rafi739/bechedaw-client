import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Log in | Bechedaw",
  description: "Log in to your Bechedaw account.",
};

export default function LoginPage() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand auth-brand" href="/" aria-label="Bechedaw home">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>bechedaw</span>
          <span className="brand-period" aria-hidden="true">.</span>
        </Link>

        <p className="eyebrow">WELCOME BACK</p>
        <h1>Good to see you again.</h1>
        <p className="auth-description">
          Log in to continue exploring your Bechedaw marketplace.
        </p>

        <LoginForm />

        <Link className="auth-back-link" href="/">
          Back to marketplace
        </Link>
      </section>
    </main>
  );
}

