"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  /** Link for each page, index 0 = page 1. Built by the caller so filters survive paging. */
  pageHrefs: string[];
}

export const BLOG_POSTS_PER_PAGE = 6;

export function Pagination({
  currentPage,
  totalPages,
  pageHrefs,
}: PaginationProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="flex items-center justify-center gap-6 mt-10 text-sm">
      {currentPage > 1 ? (
        <Link
          href={pageHrefs[currentPage - 2]}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </Link>
      ) : (
        <span className="flex items-center gap-1 text-muted-foreground/30 select-none">
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </span>
      )}

      <div className="flex items-center gap-3">
        {pages.map((page) => (
          <Link
            key={page}
            href={pageHrefs[page - 1]}
            className={cn(
              "tabular-nums transition-colors",
              page === currentPage
                ? "text-primary font-semibold underline underline-offset-4 decoration-primary/60"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {page}
          </Link>
        ))}
      </div>

      {currentPage < totalPages ? (
        <Link
          href={pageHrefs[currentPage]}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      ) : (
        <span className="flex items-center gap-1 text-muted-foreground/30 select-none">
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      )}
    </nav>
  );
}
