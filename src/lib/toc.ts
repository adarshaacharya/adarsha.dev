export type TocHeading = { depth: 2 | 3; text: string; id: string };

/** A top-level heading plus the deeper headings under it. */
export type TocChapter = {
  heading: TocHeading;
  /** Position of `heading` in the flat heading list. */
  index: number;
  children: { heading: TocHeading; index: number }[];
};

/** Posts with fewer headings than this don't get a table of contents. */
const MIN_HEADINGS = 3;

export function hasTableOfContents(headings: TocHeading[] | undefined) {
  return (headings ?? []).length >= MIN_HEADINGS;
}

/**
 * Groups headings into chapters by the post's top heading level. Older posts
 * start at H3, so the top level is whatever the shallowest heading is. A
 * deeper heading that appears before any top-level one starts its own chapter.
 */
export function buildChapters(headings: TocHeading[]): TocChapter[] {
  if (headings.length === 0) return [];
  const topDepth = Math.min(...headings.map((h) => h.depth));
  const chapters: TocChapter[] = [];

  headings.forEach((heading, index) => {
    const last = chapters[chapters.length - 1];
    if (heading.depth === topDepth || !last) {
      chapters.push({ heading, index, children: [] });
    } else {
      last.children.push({ heading, index });
    }
  });

  return chapters;
}
