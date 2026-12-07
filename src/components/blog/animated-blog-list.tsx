"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { BlogListItem, type BlogListItemData } from "./blog-list-item";

type AnimatedBlogListProps = {
  posts: BlogListItemData[];
  /** Changing this replays the stagger, e.g. when the search or topic changes. */
  listKey: string;
  emptyMessage: string;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
  },
};

export function AnimatedBlogList({
  posts,
  listKey,
  emptyMessage,
}: AnimatedBlogListProps) {
  if (posts.length === 0) {
    return (
      <div className="border-t border-border py-16 text-center">
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial={false}
      animate="visible"
      key={listKey}
      className="border-t border-border"
    >
      {posts.map((blog) => (
        <motion.div
          key={blog.slug}
          variants={itemVariants}
          transition={{
            duration: 0.4,
            ease: [0.4, 0, 0.2, 1],
          }}
          className="border-b border-border/60"
        >
          <Link
            href={`/blog/${blog.slug}`}
            className="block border-l-2 border-transparent hover:border-primary pl-4 -ml-4 transition-all duration-200"
          >
            <BlogListItem blog={blog} />
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
