"use client";

import blogImage from "@/src/assets/blog-1.jpg";
import { SectionTitle } from "@/src/components/SectionTitle";
import { Link } from "@/src/i18n/routing";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useMemo, useState } from "react";

export type BlogPostItem = {
  slug: string;
  title: string;
  excerpt?: string | null;
  image_url?: string | null;
};

const PER_PAGE = 4;

export function BlogList({ items }: { items: BlogPostItem[] }) {
  const t = useTranslations("Blog");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((post) => post.title.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const pageItems = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <section className="mx-auto max-w-[1110px] px-4 py-8">
      <label className="mx-auto mb-8 flex max-w-[380px] items-center gap-2 border-b border-primary">
        <Search className="h-4 w-4" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          className="w-full bg-transparent py-2 text-sm outline-none"
        />
      </label>

      {pageItems.length === 0 ? (
        <p className="py-16 text-center text-primary">{t("noResults")}</p>
      ) : (
        <div className="grid gap-[30px] md:grid-cols-2">
          {pageItems.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group relative block h-[320px] overflow-hidden bg-primary">
              <Image
                src={post.image_url?.startsWith("http") ? post.image_url : blogImage}
                alt={post.title}
                fill
                sizes="(min-width: 768px) 540px, 100vw"
                className="object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 flex h-[60px] items-center bg-black/50 px-4 backdrop-blur-[5px]">
                <span className="line-clamp-2 text-xs leading-tight text-white md:text-[14px]">{post.excerpt ?? post.title}</span>
              </span>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label={t("pagination")} className="mt-10 flex justify-center gap-2 text-sm">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPage(n)}
              aria-current={n === current ? "page" : undefined}
              className={`h-9 w-9 ${n === current ? "bg-primary text-white" : "text-primary hover:underline"}`}
            >
              {n}
            </button>
          ))}
        </nav>
      )}
    </section>
  );
}
