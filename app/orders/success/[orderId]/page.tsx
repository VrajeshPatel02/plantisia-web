import { Suspense } from "react";
import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { PaymentResultContent } from "@/components/checkout/payment-result-content";
import { PaymentResultFallback } from "@/components/checkout/payment-result-fallback";

type OrderSuccessPageProps = PageProps<"/orders/success/[orderId]">;

export default function OrderSuccessPage(props: OrderSuccessPageProps) {
  return <>
    <Navigation />
    <Suspense fallback={<PaymentResultFallback />}>
      <OrderSuccessResult {...props} />
    </Suspense>
    <HomeFooter />
  </>;
}

async function OrderSuccessResult({ params, searchParams }: OrderSuccessPageProps) {
  const [{ orderId }, query] = await Promise.all([params, searchParams]);
  const orderNumber = typeof query.number === "string" ? query.number : "";
  const total = Number(typeof query.total === "string" ? query.total : 0);

  return <PaymentResultContent status="success" orderId={orderId} orderNumber={orderNumber} total={Number.isFinite(total) ? total : 0} />;
}
