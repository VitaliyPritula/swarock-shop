"use client";

import { Link, useRouter } from "@/src/i18n/routing";
import { useCart } from "@/src/lib/cart";
import { supabase } from "@/src/lovable/client";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

const NEXT_STEP = "/payment/delivery1";
const fieldClass = "mt-2 h-10 w-full rounded-[1px] border border-primary bg-white px-3 text-sm outline-none focus:ring-1 focus:ring-primary";
const primaryButton = "h-10 w-full bg-primary text-sm uppercase text-white disabled:opacity-60";

export default function CheckoutPage() {
  const t = useTranslations("Checkout");
  const router = useRouter();
  const itemsCount = useCart((state) => state.items.length);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        toast.error(error.message);
        return;
      }
      router.push(NEXT_STEP);
    } catch {
      // Supabase unreachable (Failed to fetch): show a message instead of an unhandled rejection.
      toast.error(t("genericError"));
    } finally {
      setLoading(false);
    }
  }

  if (itemsCount === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl uppercase">{t("emptyCart")}</h1>
        <Link href="/catalog" className="mt-6 inline-flex h-10 items-center bg-primary px-8 text-sm uppercase text-white">
          {t("toCatalog")}
        </Link>
      </main>
    );
  }

  return (
    <>
      <section className="border-b border-primary py-4">
        <h1 className="text-center font-display text-2xl uppercase">{t("orderTitle")}</h1>
      </section>
      <section className="mx-auto grid max-w-[1110px] gap-12 px-4 py-12 md:grid-cols-2">
        <form onSubmit={login} className="max-w-[350px] space-y-4">
          <h2 className="text-lg font-bold">{t("loginTitle")}</h2>
          <p className="text-sm">{t("loginSubtitle")}</p>
          <label className="block text-sm font-bold">
            {t("email")}
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
          </label>
          <label className="block text-sm font-bold">
            {t("password")}
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={fieldClass} />
          </label>
          <button type="submit" disabled={loading} className={primaryButton}>{t("loginSubmit")}</button>
        </form>

        <div className="max-w-[350px] space-y-4">
          <h2 className="text-lg font-bold">{t("guestTitle")}</h2>
          <p className="text-sm">{t("guestText")}</p>
          <button type="button" onClick={() => router.push(NEXT_STEP)} className={`${primaryButton} mt-12`}>
            {t("guestSubmit")}
          </button>
        </div>
      </section>
    </>
  );
}
