import { MetadataRoute } from "next";
import { allBlogs } from "contentlayer/generated";
import { siteMetadata } from "@/data/siteMetadata";
import { CATEGORY_LIST, getCategoryHref } from "@/lib/categories";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = siteMetadata.siteUrl;

  const undraftedBlogs = allBlogs.filter((blog) => !blog.draft);
  const blogRoutes = undraftedBlogs.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: post.updatedAt ?? post.publishedAt,
  }));

  const routes = ["", "blog", "projects", "privacy", "newsletter"].map((route) => ({
    url: `${siteUrl}/${route}`,
    lastModified: new Date().toISOString().split("T")[0],
  }));

  const categoryRoutes = CATEGORY_LIST.map((category) => {
    const latest = undraftedBlogs
      .filter((post) => post.category === category.id)
      .map((post) => post.updatedAt ?? post.publishedAt)
      .sort()
      .at(-1);
    return {
      url: `${siteUrl}${getCategoryHref(category)}`,
      lastModified: latest ?? new Date().toISOString().split("T")[0],
    };
  });

  return [...routes, ...categoryRoutes, ...blogRoutes];
}
