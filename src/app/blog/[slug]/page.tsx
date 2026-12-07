import type { Metadata } from "next";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { hasTableOfContents, type TocHeading } from "@/lib/toc";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { allBlogs } from "contentlayer/generated";
import Balancer from "react-wrap-balancer";
import { Mdx } from "@/components/mdx";
import { siteMetadata } from "@/data/siteMetadata";
import NotFound from "@/app/not-found";
import { cn, formatDate } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { BlogPostAiMenu } from "@/components/blog/blog-post-ai-menu";
import { getBlogMarkdownUrl, getBlogPostUrl } from "@/lib/blog-markdown";
import BlogPostLoading from "./loading";
import { getCategory, getCategoryHref } from "@/lib/categories";
import { LikeHeart } from "@/components/blog/like-heart";

export const generateStaticParams = async () =>
  allBlogs.map((blog) => ({ slug: blog._raw.flattenedPath }));

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata | undefined> {
  const params = await props.params;
  const blog = allBlogs.find((blog) => blog._raw.flattenedPath === params.slug);
  if (!blog) {
    return;
  }

  const ogImage = new URL("/og", siteMetadata.siteUrl);
  ogImage.searchParams.set("title", blog.title);

  return {
    title: blog.title,
    description: blog.summary,
    alternates: {
      canonical: `/blog/${blog.slug}`,
    },
    openGraph: {
      title: blog.title,
      description: blog.summary,
      siteName: siteMetadata.title,
      locale: "en_US",
      type: "article",
      publishedTime: blog.publishedAt,
      modifiedTime: blog.updatedAt ?? blog.publishedAt,
      url: `${siteMetadata.siteUrl}/blog/${blog.slug}`,
      authors: siteMetadata.author,
      images: [
        {
          url: ogImage.toString(),
          width: 1200,
          height: 630,
          alt: blog.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.summary,
      images: [ogImage.toString()],
    },
  };
}

export default function Blog(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<BlogPostLoading />}>
      <BlogPost params={props.params} />
    </Suspense>
  );
}

async function BlogPostBody({ slug }: { slug: string }) {
  "use cache";
  cacheLife("max");

  const blog = allBlogs.find((blog) => blog._raw.flattenedPath === slug);

  if (!blog) {
    return <NotFound />;
  }

  const headings = (blog.headings ?? []) as TocHeading[];
  const category = getCategory(blog.category);
  const showToc = hasTableOfContents(headings);

  return (
    <article className="space-y-8">
      <header className="space-y-5">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link
            href="/blog"
            className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Blog
          </Link>
          {category ? (
            <>
              <span aria-hidden className="mx-2 text-muted-foreground/50">
                /
              </span>
              <Link
                href={getCategoryHref(category)}
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {category.label}
              </Link>
            </>
          ) : null}
        </nav>
        <h1 className="font-serif text-4xl sm:text-5xl tracking-tight leading-[1.1]">
          <Balancer>{blog.title}</Balancer>
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
          {blog.summary}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            <time dateTime={blog.publishedAt}>
              {formatDate(blog.publishedAt)}
            </time>
            <span aria-hidden className="mx-2 text-muted-foreground/50">
              ·
            </span>
            {blog.readingTime.text}
            {blog.updatedAt ? (
              <>
                <span aria-hidden className="mx-2 text-muted-foreground/50">
                  ·
                </span>
                {"Updated "}
                <time dateTime={blog.updatedAt}>
                  {formatDate(blog.updatedAt)}
                </time>
              </>
            ) : null}
          </p>

          <BlogPostAiMenu
            title={blog.title}
            markdownUrl={getBlogMarkdownUrl(blog.slug)}
            postUrl={getBlogPostUrl(blog.slug)}
          />
        </div>
      </header>

      <Separator />

      {showToc ? (
        <div className="xl:hidden">
          <TableOfContents
            headings={headings}
            minutes={blog.readingTime.minutes}
            variant="mobile"
          />
        </div>
      ) : null}

      <div
        className={cn(
          showToc && "xl:grid xl:grid-cols-[minmax(0,1fr)_16rem] xl:gap-10",
        )}
      >
        {/* data-toc-content: the table of contents measures reading progress against this. */}
        <div className="min-w-0" data-toc-content="">
          <Mdx
            code={blog.body.code}
            beforeNote={
              <LikeHeart
                slug={slug}
                className={cn(
                  "not-prose mt-16 justify-center",
                  showToc && "xl:hidden",
                )}
              />
            }
          />
        </div>
        {showToc ? (
          <aside className="hidden xl:block">
            <TableOfContents
              headings={headings}
              minutes={blog.readingTime.minutes}
              variant="rail"
              railFooter={<LikeHeart slug={slug} />}
            />
          </aside>
        ) : null}
      </div>
    </article>
  );
}

async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return <BlogPostBody slug={slug} />;
}
