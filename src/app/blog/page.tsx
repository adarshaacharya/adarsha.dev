import { BlogIndex } from "@/components/blog/blog-index";
import { getCategoryBySlug } from "@/lib/categories";
import { generatePageMetadata } from "../seo";

export const metadata = generatePageMetadata({
  title: "Blog",
  description:
    "Explore my blog posts on Javascript, Typescript, React.js, Next.js, Prisma, Nest.js, AI , LLMs and more.",
});

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Blog({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = parseInt(firstParam(resolvedSearchParams.page) ?? "", 10) || 1;
  const searchQuery = firstParam(resolvedSearchParams.search)?.trim() ?? "";
  const category = getCategoryBySlug(firstParam(resolvedSearchParams.category));

  return (
    <div className="space-y-10 md:space-y-12">
      <section>
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight leading-tight">
          Blog
        </h1>
        <p className="mt-2 mb-7 text-muted-foreground text-sm md:text-base leading-relaxed">
          Technical writing on TypeScript, React, Next.js, and AI.
        </p>

        <BlogIndex
          mode="query"
          category={category}
          searchQuery={searchQuery}
          page={page}
        />
      </section>
    </div>
  );
}
