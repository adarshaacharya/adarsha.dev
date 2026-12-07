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
      <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase leading-none tracking-[0.06em]">
        {category ? (
          <>
            <span className="text-primary">{category.label}</span>
            <span className="text-muted-foreground/50" aria-hidden>
              /
            </span>
          </>
        ) : null}
        <time dateTime={blog.publishedAt} className="text-muted-foreground">
          {formatShortDate(blog.publishedAt)}
        </time>
      </p>
      <h2 className="mt-2.5 font-serif text-xl sm:text-[1.5625rem] leading-[1.2] group-hover:text-primary transition-colors duration-200">
        {blog.title}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
        {blog.summary}
      </p>
    </article>
  );
}
