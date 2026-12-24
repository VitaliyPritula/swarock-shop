import { CatalogView } from "@/src/components/CatalogView";
import { localProducts } from "@/src/lib/catalog";
import { searchProducts } from "@/src/lib/shop.functions";
import { getTranslations } from "next-intl/server";

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const t = await getTranslations("Products");
  const catalogT = await getTranslations("Catalog");
  const databaseProducts = q ? await searchProducts(q).catch(() => []) : [];

  const normalizedQuery = q.trim().toLowerCase();
  const fallbackProducts = normalizedQuery
    ? localProducts
        .filter((product) => t(`items.${product.translationKey}.name`).toLowerCase().includes(normalizedQuery))
        .map((product) => ({
          id: product.slug,
          slug: product.slug,
          name: t(`items.${product.translationKey}.name`),
          price: product.price,
          image_url: product.imageKey,
          material: t(`items.${product.translationKey}.material`),
          is_new: product.isNew,
          is_popular: product.isPopular,
        }))
    : [];

  const results = databaseProducts.length > 0 ? databaseProducts : fallbackProducts;
  // Design "Поиск (ошибка)": when nothing matches, suggest popular products.
  const recommended = results.length === 0
    ? localProducts
        .filter((product) => product.isPopular)
        .slice(0, 6)
        .map((product) => ({
          slug: product.slug,
          name: t(`items.${product.translationKey}.name`),
          price: product.price,
          image_url: product.imageKey,
          material: t(`items.${product.translationKey}.material`),
        }))
    : undefined;

  return (
    <CatalogView
      title={q ? catalogT("searchResultsTitle", { query: q }) : catalogT("searchTitle")}
      products={results}
      recommended={recommended}
    />
  );
}
