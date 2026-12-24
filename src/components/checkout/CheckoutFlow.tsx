"use client";

import { Link, useRouter } from "@/src/i18n/routing";
import { useCart, type CartItem } from "@/src/lib/cart";
import { DRAFT_KEY, parseDraft, writeDraft, type CheckoutDraft } from "@/src/lib/checkoutDraft";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore, type FormEvent } from "react";

export type CheckoutStepId = "delivery1" | "delivery2" | "delivery3";

const STEPS: CheckoutStepId[] = ["delivery1", "delivery2", "delivery3"];
const readRaw = () => sessionStorage.getItem(DRAFT_KEY);
const subscribeNever = () => () => {};
const fieldClass = "mt-2 h-10 w-full rounded-[1px] border border-primary bg-white px-3 text-sm outline-none focus:ring-1 focus:ring-primary";
const labelClass = "block text-sm";
const primaryButton = "h-10 bg-primary px-8 text-sm uppercase text-white disabled:opacity-60";

export function CheckoutFlow({ step }: { step: CheckoutStepId }) {
  const t = useTranslations("Checkout");
  const items = useCart((s) => s.items);
  const total = useCart((s) => s.total());
  // Read sessionStorage on the client only: undefined (server / hydration) renders nothing.
  const raw = useSyncExternalStore(subscribeNever, readRaw, () => undefined);
  const draft = useMemo(() => parseDraft(raw ?? null), [raw]);
  if (raw === undefined) return null;

  // The cart is cleared on the confirmation step, so only the first two steps need items.
  const cartIsEmpty = items.length === 0 && step !== "delivery3";

  return (
    <>
      <StepsHeader step={step} />
      {cartIsEmpty ? (
        <EmptyCart />
      ) : step === "delivery1" ? (
        <DeliveryStep draft={draft} items={items} total={total} />
      ) : step === "delivery2" ? (
        <PaymentStep draft={draft} items={items} total={total} />
      ) : (
        <ConfirmStep draft={draft} />
      )}
    </>
  );
}

function StepsHeader({ step }: { step: CheckoutStepId }) {
  const t = useTranslations("Checkout");
  const labels = [t("stepDelivery"), t("stepPayment"), t("stepConfirm")];
  const active = STEPS.indexOf(step);

  return (
    <section className="border-b border-primary">
      <div className="mx-auto flex max-w-[1110px] flex-wrap items-center justify-center gap-x-4 py-4 font-display uppercase">
        {labels.map((label, index) => (
          <span key={label} className="flex items-center gap-4">
            {index > 0 && <span className="text-primary">|</span>}
            <span className={index === active ? "text-2xl text-primary" : "text-base text-primary/60"}>{label}</span>
          </span>
        ))}
      </div>
      <div className="mx-auto max-w-[1110px] px-4 pb-3 text-xs">
        <Link href="/" className="underline">{t("backHome")}</Link>
      </div>
    </section>
  );
}

function EmptyCart() {
  const t = useTranslations("Checkout");
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl uppercase">{t("emptyCart")}</h1>
      <Link href="/catalog" className={`mt-6 inline-flex items-center ${primaryButton}`}>
        {t("toCatalog")}
      </Link>
    </main>
  );
}

function DeliveryStep({ draft, items, total }: { draft: CheckoutDraft | null; items: CartItem[]; total: number }) {
  const t = useTranslations("Checkout");
  const router = useRouter();
  const [delivery, setDelivery] = useState<CheckoutDraft["delivery"]>(draft?.delivery ?? "nova");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    writeDraft({
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      city: String(form.get("city") ?? ""),
      address: String(form.get("address") ?? ""),
      comment: String(form.get("comment") ?? ""),
      delivery,
    });
    router.push("/payment/delivery2");
  }

  return (
    <section className="mx-auto grid max-w-[1110px] items-start gap-10 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_350px]">
      <form onSubmit={submit} className="max-w-[560px] space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>{t("fullName")}<input required name="name" defaultValue={draft?.name} className={fieldClass} /></label>
          <label className={labelClass}>{t("phone")}<input required name="phone" type="tel" defaultValue={draft?.phone} className={fieldClass} /></label>
        </div>
        <label className={`${labelClass} block`}>{t("email")}<input name="email" type="email" defaultValue={draft?.email} className={fieldClass} /></label>

        <fieldset className="space-y-3">
          <legend className="mb-2 text-sm font-bold">{t("deliveryMethod")}</legend>
          <DeliveryOption value="nova" current={delivery} onChange={setDelivery} label={t("novaPost")} text={t("novaPostText")} />
          <DeliveryOption value="courier" current={delivery} onChange={setDelivery} label={t("courier")} text={t("courierText")} />
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>{t("city")}<input required name="city" defaultValue={draft?.city} className={fieldClass} /></label>
          <label className={labelClass}>
            {delivery === "nova" ? t("address") : t("courierAddress")}
            <input required name="address" defaultValue={draft?.address} className={fieldClass} />
          </label>
        </div>

        <label className={`${labelClass} block`}>{t("comment")}<textarea name="comment" rows={3} defaultValue={draft?.comment} className="mt-2 w-full border border-primary px-3 py-2 text-sm outline-none" /></label>

        <button type="submit" className={primaryButton}>{t("toPayment")}</button>
      </form>

      <OrderSummary items={items} total={total} />
    </section>
  );
}

function DeliveryOption({
  value,
  current,
  onChange,
  label,
  text,
}: {
  value: CheckoutDraft["delivery"];
  current: CheckoutDraft["delivery"];
  onChange: (value: CheckoutDraft["delivery"]) => void;
  label: string;
  text: string;
}) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 border p-4 ${current === value ? "border-primary" : "border-border"}`}>
      <input type="radio" name="delivery" className="mt-1" checked={current === value} onChange={() => onChange(value)} />
      <span>
        <strong className="block text-sm">{label}</strong>
        <span className="mt-1 block text-xs text-primary">{text}</span>
      </span>
    </label>
  );
}

function PaymentStep({ draft, items, total }: { draft: CheckoutDraft | null; items: CartItem[]; total: number }) {
  const t = useTranslations("Checkout");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!draft) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-primary">{t("startFromDelivery")}</p>
        <Link href="/payment/delivery1" className={`mt-6 inline-flex items-center ${primaryButton}`}>{t("stepDelivery")}</Link>
      </main>
    );
  }

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: draft!.name,
          phone: draft!.phone,
          email: draft!.email,
          city: draft!.city,
          address: draft!.address,
          comment: draft!.comment,
          delivery: draft!.delivery,
          payment: "card",
          items: items.map((item) => ({
            productId: item.productId,
            name: item.name,
            size: item.size,
            qty: item.qty,
            price: item.price,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error === "ORDER_SUBMISSION_FAILED" ? t("submitError") : data.error ?? t("submitError"));
      }
      writeDraft({ ...draft!, orderId: data.orderId as string });
      router.push("/payment/delivery3");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("genericError"));
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto grid max-w-[1110px] items-start gap-10 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_350px]">
      <form onSubmit={pay} className="max-w-[446px] space-y-4 border border-primary p-5">
        <label className={`${labelClass} block`}>{t("cardNumber")}<input required inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" className={fieldClass} /></label>
        <div className="grid grid-cols-3 gap-3">
          <label className={`${labelClass} col-span-2`}>{t("cardExpiry")}<input required inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" className={fieldClass} /></label>
          <label className={labelClass}>CVV<input required inputMode="numeric" autoComplete="cc-csc" placeholder="000" className={fieldClass} /></label>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={loading} className={`${primaryButton} w-full`}>
          {loading ? t("submitting") : t("payNow")}
        </button>
      </form>

      <OrderSummary items={items} total={total} />
    </section>
  );
}

function ConfirmStep({ draft }: { draft: CheckoutDraft | null }) {
  const t = useTranslations("Checkout");
  const clear = useCart((s) => s.clear);

  useEffect(() => {
    if (draft?.orderId) clear();
  }, [draft?.orderId, clear]);

  return (
    <section className="mx-auto max-w-[1110px] px-4 py-16 text-center text-primary">
      <h2 className="font-display text-lg uppercase">{t("paidTitle")}</h2>
      <p className="mt-10 text-base">
        {t("paidThanks")}
      </p>
      <p className="mt-3 text-base">{t("paidEmail")}</p>
      {draft?.orderId && (
        <p className="mt-6 text-sm">
          {t("orderNumber")} <strong className="text-primary">{draft.orderId}</strong>
        </p>
      )}
      <Link href="/catalog" className={`mt-10 inline-flex items-center ${primaryButton}`}>
        {t("toCatalog")}
      </Link>
    </section>
  );
}

function OrderSummary({ items, total }: { items: CartItem[]; total: number }) {
  const t = useTranslations("Checkout");
  return (
    <aside className="h-fit border border-primary">
      <h2 className="border-b border-primary px-5 py-4 text-center font-display text-lg uppercase">{t("yourOrder")}</h2>
      <div className="space-y-4 px-5 py-4">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 border-b border-border pb-4 last:border-0">
            <div className="h-20 w-20 shrink-0 overflow-hidden bg-secondary/30">
              <Image src={item.image} alt={item.name} width={80} height={80} className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium">{item.name}</p>
              {item.size && <p className="mt-1 text-xs text-primary">{t("size")} {item.size.toUpperCase()}</p>}
              <p className="mt-1 text-xs text-primary">{t("qty")} {item.qty}</p>
            </div>
            <strong className="shrink-0 text-sm">{item.price * item.qty} ₴</strong>
          </div>
        ))}
      </div>
      <div className="flex justify-between border-t border-primary px-5 py-5 font-semibold">
        <span>{t("amountDue")}</span>
        <span>{total} ₴</span>
      </div>
    </aside>
  );
}
