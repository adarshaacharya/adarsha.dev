"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { allBlogs } from "contentlayer/generated";
import {
  addPostLikes,
  getPostLikes,
  isTursoConfigured,
  MAX_LIKES_PER_READER,
  type PostLikes,
} from "@/lib/turso";

const EMPTY: PostLikes = { total: 0, mine: 0 };

/** Used when LIKES_SALT is unset (local dev). Set LIKES_SALT in production. */
const FALLBACK_SALT = "adarsha.dev/post-likes";

const addSchema = z.object({
  slug: z.string().min(1).max(200),
  n: z.number().int().min(1).max(MAX_LIKES_PER_READER),
});

function isKnownSlug(slug: string) {
  return allBlogs.some((blog) => blog._raw.flattenedPath === slug);
}

/** A salted hash of the client IP, so raw addresses are never stored. */
async function getReader() {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headerList.get("x-real-ip")?.trim() || "unknown";
  const salt = process.env.LIKES_SALT || FALLBACK_SALT;

  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export async function getLikes(slug: string): Promise<PostLikes> {
  if (typeof slug !== "string" || !isKnownSlug(slug) || !isTursoConfigured()) {
    return EMPTY;
  }

  try {
    return await getPostLikes(slug, await getReader());
  } catch (error) {
    console.error("Loading post likes failed:", error);
    return EMPTY;
  }
}

/**
 * Adds `n` likes from the current reader, capped at MAX_LIKES_PER_READER per
 * post. Returns the new totals, or null when the likes could not be saved
 * (bad input, no database configured, or a database error) so the client can
 * keep its optimistic count instead of snapping back to zero.
 */
export async function addLikes(
  slug: string,
  n: number,
): Promise<PostLikes | null> {
  const result = addSchema.safeParse({ slug, n });

  if (!result.success || !isKnownSlug(result.data.slug)) {
    return null;
  }

  if (!isTursoConfigured()) {
    return null;
  }

  try {
    return await addPostLikes(
      result.data.slug,
      await getReader(),
      result.data.n,
    );
  } catch (error) {
    console.error("Saving post likes failed:", error);
    return null;
  }
}
