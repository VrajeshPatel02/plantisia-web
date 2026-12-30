import { Suspense } from "react";
import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { PaymentResultContent } from "@/components/checkout/payment-result-content";
import { PaymentResultFallback } from "@/components/checkout/payment-result-fallback";

type PaymentFailedPageProps = PageProps<"/payment/failed">;

export default function PaymentFailedPage(props: PaymentFailedPageProps) {
  return <>
    <Navigation />
    <Suspense fallback={<PaymentResultFallback />}>
      <PaymentFailedResult {...props} />
    </Suspense>
    <HomeFooter />
  </>;
}

async function PaymentFailedResult({ searchParams }: PaymentFailedPageProps) {
  const query = await searchParams;
  const orderId = typeof query.orderId === "string" ? query.orderId : "";
  const orderNumber = typeof query.number === "string" ? query.number : "";
  const message = typeof query.message === "string" ? query.message : "";
  const total = Number(typeof query.total === "string" ? query.total : 0);
  const verificationPending = query.verification === "1";

  return <PaymentResultContent status="failed" orderId={orderId} orderNumber={orderNumber} total={Number.isFinite(total) ? total : 0} message={message} verificationPending={verificationPending} />;
}
