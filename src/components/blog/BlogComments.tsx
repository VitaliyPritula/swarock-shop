"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";

// shortcut: comments are not stored yet (no table in Supabase), the form only confirms submission.
export function BlogComments() {
  const t = useTranslations("Blog");
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
  }

  return (
    <section className="mt-16 border-t border-primary pt-8">
      <h2 className="font-display text-lg uppercase">{t("comments")}</h2>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <h3 className="text-sm font-bold">{t("leaveComment")}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <input required name="name" placeholder={t("name")} className="h-10 border border-primary px-3 text-sm outline-none" />
          <input name="email" type="email" placeholder={t("email")} className="h-10 border border-primary px-3 text-sm outline-none" />
        </div>
        <textarea required name="comment" rows={5} placeholder={t("comment")} className="w-full border border-primary px-3 py-2 text-sm outline-none" />
        <button type="submit" className="h-10 bg-primary px-8 text-sm uppercase text-white">{t("send")}</button>
        {sent && <p role="status" className="text-sm text-primary">{t("commentSent")}</p>}
      </form>
    </section>
  );
}
