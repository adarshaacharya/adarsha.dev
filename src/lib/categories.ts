/**
 * Blog categories. The ids are what posts set in their `category`
 * frontmatter (contentlayer validates them against CATEGORY_IDS); the slug is
 * what shows up in URLs (`/blog/category/<slug>` and `/blog?category=<slug>`).
 * Order here is the order of the chips on /blog.
 */
export const CATEGORY_IDS = [
  "ai",
  "react",
  "auth",
  "backend",
  "tooling",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type Category = {
  id: CategoryId;
  label: string;
  slug: string;
  description: string;
};

export const CATEGORIES: Record<CategoryId, Category> = {
  ai: {
    id: "ai",
    label: "AI & Agents",
    slug: "ai-agents",
    description:
      "Coding agents, MCP, retrieval and the plumbing around language models.",
  },
  react: {
    id: "react",
    label: "React & Next.js",
    slug: "react-nextjs",
    description:
      "React internals, Next.js and TanStack, forms, state and the libraries around them.",
  },
  auth: {
    id: "auth",
    label: "Auth & Security",
    slug: "auth-security",
    description:
      "Sign-in, single sign-on and deciding who is allowed to see what.",
  },
  backend: {
    id: "backend",
    label: "Backend",
    slug: "backend",
    description:
      "NestJS and Elysia services: response shapes, storage, email and code generation.",
  },
  tooling: {
    id: "tooling",
    label: "Tooling",
    slug: "tooling",
    description: "Language features and the tools that keep a codebase tidy.",
  },
};

export const CATEGORY_LIST: Category[] = CATEGORY_IDS.map((id) => CATEGORIES[id]);

export function getCategory(id: string): Category | undefined {
  return CATEGORIES[id as CategoryId];
}

export function getCategoryBySlug(slug: string | undefined | null) {
  if (!slug) return undefined;
  return CATEGORY_LIST.find((category) => category.slug === slug);
}

export function getCategoryHref(category: Category) {
  return `/blog/category/${category.slug}`;
}
