import { SiteHeader } from "@/components/layout/site-header";
import { MyOrders } from "@/components/orders/my-orders";

export default function OrdersPage() {
  return (
    <>
      <SiteHeader />
      <main className="orders-page">
        <MyOrders />
      </main>
    </>
  );
}
