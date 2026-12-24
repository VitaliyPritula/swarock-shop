import { BlogList, type BlogPostItem } from "@/src/components/blog/BlogList";
import { Link } from "@/src/i18n/routing";
import { listBlog } from "@/src/lib/shop.functions";
import { getTranslations } from "next-intl/server";

export default async function BlogPage() {
  const t = await getTranslations("Blog");
  const posts = await listBlog().catch(() => []);
  const fallbackSlugs = ["rok-szcogoden", "dobir-rozmiru", "novi-relizy"] as const;
  const fallbackPosts: BlogPostItem[] = fallbackSlugs.map((slug) => ({
    slug,
    title: t(`fallbackPosts.${slug}.title`),
    excerpt: t(`fallbackPosts.${slug}.excerpt`),
  }));
  const items: BlogPostItem[] = posts.length > 0 ? posts : fallbackPosts;

  return (
    <>
      <section className="border-b border-border bg-background py-2">
        <div className="mx-auto max-w-[1440px] px-4 md:px-8">
          <div className="flex flex-col items-center gap-2 sm:flex-row">
            <nav className="flex-[0_0_22%] text-xs text-primary">
              <Link href="/" className="hover:underline">{t("home")}</Link>
              <span className="mx-2">/</span>
              <span>{t("pageTitle")}</span>
            </nav>
            <h1 className="font-display text-2xl uppercase tracking-widest">{t("title")}</h1>
          </div>
        </div>
      </section>
      <BlogList items={items} />
    </>
  );
}
