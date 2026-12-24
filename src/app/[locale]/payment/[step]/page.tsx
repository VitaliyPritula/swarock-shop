import { CheckoutFlow, type CheckoutStepId } from "@/src/components/checkout/CheckoutFlow";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ locale: string; step: string }>;
};

const paymentSteps: CheckoutStepId[] = ["delivery1", "delivery2", "delivery3"];

export default async function PaymentStepPage({ params }: Props) {
  const { step } = await params;
  const paymentStep = paymentSteps.find((item) => item === step);
  if (!paymentStep) notFound();

  return <CheckoutFlow step={paymentStep} />;
}
