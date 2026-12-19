"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type BuyNowButtonProps = {
  listingId: string;
};

export function BuyNowButton({ listingId }: BuyNowButtonProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const role = (
    session?.user as { role?: string } | undefined
  )?.role;

  function handleBuyNow() {
    if (!session?.user) {
      router.push("/login");
      return;
    }

    if (role !== "buyer") {
      return;
    }

    router.push(`/checkout/${encodeURIComponent(listingId)}`);
  }

  return (
    <div className="checkout-buy-action">
      <button
        className="button checkout-buy-button"
        type="button"
        disabled={isPending || (Boolean(session?.user) && role !== "buyer")}
        onClick={handleBuyNow}
      >
        {isPending
          ? "Checking account..."
          : !session?.user
            ? "Log in to buy"
            : role !== "buyer"
              ? "Buyer account required"
              : "Buy Now"}
      </button>

      {!isPending && session?.user && role !== "buyer" && (
        <p className="checkout-hint">
          Only buyer accounts can place orders.
        </p>
      )}
    </div>
  );
}
