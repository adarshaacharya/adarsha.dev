import { getCategory } from "@/lib/categories";
import type { Blog } from "contentlayer/generated";

export type BlogListItemData = Pick<
  Blog,
  | "readingTime"
  | "slug"
  | "title"
  | "summary"
  | "publishedAt"
  | "updatedAt"
  | "category"
>;

function formatShortDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function BlogListItem({ blog }: { blog: BlogListItemData }) {
  const category = getCategory(blog.category);

  return (
    <article className="group py-6">
      <h2 className="font-serif text-xl sm:text-[1.5625rem] leading-[1.2] group-hover:text-primary transition-colors duration-200">
        {blog.title}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
        {blog.summary}
      </p>
      <p className="mt-3 text-[13px] text-muted-foreground/80">
        <time dateTime={blog.publishedAt}>
          {formatShortDate(blog.publishedAt)}
        </time>
        {category ? <> in {category.label}</> : null}
      </p>
    </article>
  );
}
