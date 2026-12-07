import Link from "next/link";
import { AnimatedBlogList } from "@/components/blog/animated-blog-list";
import { Pagination } from "@/components/blog/pagination";
import { SearchInput } from "@/components/blog/search-input";
import { getPublishedBlogs } from "@/lib/blog";
import {
  CATEGORY_LIST,
  getCategoryHref,
  type Category,
} from "@/lib/categories";
import { cn } from "@/lib/utils";

const BLOG_POSTS_PER_PAGE = 6;

type BlogIndexProps = {
  /** The topic being shown, if any. */
  category?: Category;
  searchQuery: string;
  page: number;
  /**
   * How topic links are built. On /blog the topic is a `?category=` param;
   * on /blog/category/[slug] the chips go to the other topic pages.
   */
  mode: "query" | "route";
};

type HrefParts = { category?: Category; search?: string; page?: number };

function buildHref(mode: BlogIndexProps["mode"], parts: HrefParts) {
  const params = new URLSearchParams();
  let pathname = "/blog";

  if (parts.category) {
    if (mode === "route") pathname = getCategoryHref(parts.category);
    else params.set("category", parts.category.slug);
  }
  if (parts.search) params.set("search", parts.search);
  if (parts.page && parts.page > 1) params.set("page", String(parts.page));

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

function pluralizePosts(count: number) {
  return `${count} ${count === 1 ? "post" : "posts"}`;
}

export function BlogIndex({
  category,
  searchQuery,
  page,
  mode,
}: BlogIndexProps) {
  const blogs = getPublishedBlogs();

  const counts = new Map<string, number>();
  for (const blog of blogs) {
    counts.set(blog.category, (counts.get(blog.category) ?? 0) + 1);
  }

  const query = searchQuery.trim().toLowerCase();
  const filteredBlogs = blogs.filter((blog) => {
    if (category && blog.category !== category.id) return false;
    if (!query) return true;
    return (
      blog.title.toLowerCase().includes(query) ||
      blog.summary.toLowerCase().includes(query)
    );
  });

  const totalPages = Math.ceil(filteredBlogs.length / BLOG_POSTS_PER_PAGE);
  const currentPage = page > totalPages || page < 1 ? 1 : page;
  const currentPosts = filteredBlogs.slice(
    (currentPage - 1) * BLOG_POSTS_PER_PAGE,
    currentPage * BLOG_POSTS_PER_PAGE,
  );

  const chips = [
    { key: "all", label: "All", count: blogs.length, category: undefined },
    ...CATEGORY_LIST.map((item) => ({
      key: item.id,
      label: item.label,
      count: counts.get(item.id) ?? 0,
      category: item,
    })),
  ];

  let status = pluralizePosts(filteredBlogs.length);
  if (category) status += ` in ${category.label}`;
  if (searchQuery) status += ` matching “${searchQuery}”`;

  const emptyMessage = searchQuery
    ? `No articles found matching "${searchQuery}"`
    : "No articles found";

  return (
    <>
      <div>
        <SearchInput />

        <nav aria-label="Filter by topic" className="mt-4">
          <ul className="flex flex-wrap gap-2">
            {chips.map((chip) => {
              const selected = chip.category?.id === category?.id;
              return (
                <li key={chip.key}>
                  <Link
                    href={buildHref(mode, {
                      category: chip.category,
                      search: searchQuery,
                    })}
                    aria-current={selected ? "page" : undefined}
                    scroll={false}
                    className={cn(
                      "inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-[13.5px] transition-colors duration-200",
                      "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-primary",
                      selected
                        ? "border-primary/50 bg-primary/10 font-medium text-foreground dark:bg-primary/15"
                        : "border-border text-foreground/70 hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={cn(
                        "font-mono text-[11px] tabular-nums",
                        selected ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {chip.count}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-[18px] flex min-h-9 items-center justify-between gap-4 text-[13px] text-muted-foreground">
          <p aria-live="polite">{status}</p>
          {category ? (
            <Link
              href={buildHref("query", { search: searchQuery })}
              scroll={false}
              className="inline-flex min-h-9 shrink-0 items-center text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
            >
              Clear filter
            </Link>
          ) : null}
        </div>
      </div>

      <AnimatedBlogList
        posts={currentPosts}
        listKey={`${category?.id ?? "all"}:${query}:${currentPage}`}
        emptyMessage={emptyMessage}
      />

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageHrefs={Array.from({ length: totalPages }, (_, i) =>
            buildHref(mode, {
              category,
              search: searchQuery,
              page: i + 1,
            }),
          )}
        />
      )}
    </>
  );
}
