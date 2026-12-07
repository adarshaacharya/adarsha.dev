import {
  ComputedFields,
  defineDocumentType,
  makeSource,
} from "contentlayer2/source-files";
import remarkGfm from "remark-gfm";
import rehypePrettyCode, {
  CharsElement,
  LineElement,
} from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import readingTime from "reading-time";
import GithubSlugger from "github-slugger";
import { CATEGORY_IDS } from "./src/lib/categories";

export type TocHeading = { depth: 2 | 3; text: string; id: string };

/**
 * Pulls H2 and H3 headings out of the raw MDX for the table of contents.
 * Ids come from the same slugger rehype-slug uses, fed every heading in
 * document order, so duplicate headings get the same -1, -2 suffixes.
 */
function extractHeadings(raw: string): TocHeading[] {
  const slugger = new GithubSlugger();
  const headings: TocHeading[] = [];
  let fence: string | null = null;

  for (const line of raw.split("\n")) {
    const fenceMatch = line.match(/^\s*(```|~~~)/);
    if (fenceMatch) {
      fence = fence === null ? fenceMatch[1] : fence === fenceMatch[1] ? null : fence;
      continue;
    }
    if (fence) continue;

    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;

    const text = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/(\*\*|__|\*|_)(.+?)\1/g, "$2")
      .trim();
    const id = slugger.slug(text);
    const depth = match[1].length;

    if (depth === 2 || depth === 3) headings.push({ depth, text, id });
  }

  return headings;
}

/** @type {import('contentlayer/source-files').ComputedFields} */
const computedFields: ComputedFields = {
  slug: {
    type: "string",
    resolve: (doc) => doc._raw.flattenedPath.replace(/^.+?(\/)/, ""),
  },
  readingTime: {
    type: "json",
    resolve: (doc) => {
      return readingTime(doc.body.raw);
    },
  },
  headings: {
    type: "json",
    resolve: (doc) => extractHeadings(doc.body.raw),
  },
};

export const Blog = defineDocumentType(() => ({
  name: "Blog",
  filePathPattern: `**/*.mdx`,
  contentType: "mdx",
  fields: {
    title: {
      type: "string",
      required: true,
    },
    publishedAt: {
      type: "string",
      required: true,
    },
    updatedAt: {
      type: "string",
    },
    summary: {
      type: "string",
      required: true,
    },
    category: {
      type: "enum",
      options: [...CATEGORY_IDS],
      required: true,
    },
    image: {
      type: "string",
    },
    draft: {
      type: "boolean",
      default: false,
    },
  },
  computedFields,
}));

export default makeSource({
  contentDirPath: "src/content",
  documentTypes: [Blog],
  mdx: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypePrettyCode as any,
        {
          theme: {
            dark: "one-dark-pro",
            light: "github-light",
          },
          keepBackground: false,
     

          onVisitHighlightedLine(node: LineElement) {
            if (
              node.properties.className &&
              node.properties.className.length > 0
            ) {
              node.properties.className.push("line--highlighted");
            } else {
              node.properties.className = ["line--highlighted"];
            }
          },
          onVisitHighlightedChars(node: CharsElement) {
            node.properties.className = ["word--highlighted"];
          },
        },
      ],
      [
        rehypeAutolinkHeadings,
        {
          properties: {
            className: ["anchor"],
          },
        },
      ],
    ],
  },
});
