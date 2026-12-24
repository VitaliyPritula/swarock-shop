import blogImage from "@/src/assets/blog-1.jpg";
import { BlogComments } from "@/src/components/blog/BlogComments";
import { Link } from "@/src/i18n/routing";
import { getBlogPost } from "@/src/lib/shop.functions";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const t = await getTranslations("Blog");
  const post = await getBlogPost(slug).catch(() => null);
  const fallbackSlugs = ["rok-szcogoden", "dobir-rozmiru", "novi-relizy"] as const;
  const fallbackSlug = fallbackSlugs.find((item) => item === slug);

  if (!post && !fallbackSlug) notFound();

  const title = post?.title ?? t(`fallbackPosts.${fallbackSlug!}.title`);
  const content = post?.content ?? t(`fallbackPosts.${fallbackSlug!}.content`);
  const hero = post?.image_url?.startsWith("http") ? post.image_url : null;

  return (
    <section>
      <nav className="flex items-center border-b border-border py-4 text-xs text-primary xl:px-10">
        <div className="mx-auto flex w-full max-w-[1440px] items-center gap-2 px-4 md:px-8 xl:px-10">
          <Link href="/" className="text-sm font-medium tracking-widest text-primary hover:text-foreground">
            {t("home")}
          </Link>
          <span>|</span>
          <Link href="/blog" className="hover:text-foreground hover:underline">
            {t("pageTitle")}
          </Link>
          <span>|</span>
          <span className="text-foreground">{title}</span>
        </div>
      </nav>

      <main className="mx-auto max-w-[1110px] px-4 py-8">
        <article className="mx-auto max-w-[760px]">
          <h1 className="text-center font-display text-2xl uppercase">{title}</h1>
          <div className="relative mx-auto mt-8 aspect-[9/8] w-full max-w-[540px]">
            {hero ? (
              <Image src={hero} alt={title} fill sizes="540px" className="object-cover" />
            ) : (
              <Image src={blogImage} alt={title} fill sizes="540px" className="object-cover" />
            )}
          </div>
          <p className="mt-8 text-base leading-8 text-primary">{content}</p>
        </article>

        <div className="mx-auto max-w-[760px]">
          <BlogComments />
        </div>
      </main>
    </section>
  );
}
