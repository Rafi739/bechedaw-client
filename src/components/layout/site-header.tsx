"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const navigation = [
  { label: "Discover", href: "#featured" },
  { label: "Categories", href: "#categories" },
  { label: "Our story", href: "#about" },
];

export function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const userRole = (
    session?.user as { role?: string } | undefined
  )?.role;

  async function handleLogout() {
    await authClient.signOut();
    router.refresh();
  }

  return (
    <header className="site-header">
      <div className="page-container">
        <div className="header-main">
          <Link className="brand" href="/" aria-label="Bechedaw home">
            <span className="brand-mark" aria-hidden="true">B</span>
            <span>bechedaw</span>
            <span className="brand-period" aria-hidden="true">.</span>
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <a key={item.label} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            {!isPending && (
              session?.user ? (
                <>
                  {userRole === "buyer" && (
                    <Link
                      className="button button-outline"
                      href="/orders"
                    >
                      My Orders
                    </Link>
                  )}

                  {userRole === "buyer" && (
                    <Link
                      className="button button-outline"
                      href="/seller-application"
                    >
                      Become a Seller
                    </Link>
                  )}

                  {userRole === "seller" && (
                    <Link
                      className="button button-outline"
                      href="/seller-dashboard"
                    >
                      Dashboard
                    </Link>
                  )}

                  <span className="header-user-name">
                    Hi, {session.user.name}
                  </span>

                  <button
                    className="button button-outline"
                    type="button"
                    onClick={handleLogout}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link className="button button-login" href="/login">
                    Log in
                  </Link>
                  <Link className="button button-header" href="/signup">
                    Sign up
                  </Link>
                </>
              )
            )}

            <a className="button button-header header-explore" href="#featured">
              Start exploring <span aria-hidden="true">â†—</span>
            </a>
          </div>
        </div>

        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navigation.map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

