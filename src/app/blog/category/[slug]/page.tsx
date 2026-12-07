import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndex } from "@/components/blog/blog-index";
import { generatePageMetadata } from "@/app/seo";
import {
  CATEGORY_LIST,
  getCategoryBySlug,
  getCategoryHref,
} from "@/lib/categories";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export function generateStaticParams() {
  return CATEGORY_LIST.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata(props: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};

  return generatePageMetadata({
    title: category.label,
    description: category.description,
    alternates: { canonical: getCategoryHref(category) },
  });
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BlogCategoryPage(props: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ slug }, searchParams] = await Promise.all([
    props.params,
    props.searchParams,
  ]);
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const page = parseInt(firstParam(searchParams.page) ?? "", 10) || 1;
  const searchQuery = firstParam(searchParams.search)?.trim() ?? "";

  return (
    <div className="space-y-10 md:space-y-12">
      <section>
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight leading-tight">
          {category.label}
        </h1>
        <p className="mt-2 mb-7 text-muted-foreground text-sm md:text-base leading-relaxed">
          {category.description}
        </p>

        <BlogIndex
          mode="route"
          category={category}
          searchQuery={searchQuery}
          page={page}
        />
      </section>
    </div>
  );
}
