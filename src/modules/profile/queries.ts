import { cache } from "react";
import { unstable_cache } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { category, creator } from "@/lib/db/schema";
import type { PublicCreator } from "./types";

// Server-only (imports the pg client) — keep out of ./data, which the client
// bundle pulls in through the Profile component.
async function findPublicCreator(
  username: string,
): Promise<PublicCreator | null> {
  const rows = await db
    .select({
      displayName: creator.displayName,
      username: creator.username,
      bio: creator.bio,
      avatarUrl: creator.avatarUrl,
      categoryName: category.name,
      tipPresets: creator.tipPresets,
      allowCustomAmount: creator.allowCustomAmount,
      suspended: creator.suspended,
    })
    .from(creator)
    .innerJoin(category, eq(creator.categoryId, category.id))
    .where(eq(creator.username, username))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  const { suspended, ...publicCreator } = row;
  if (suspended) return null;

  return publicCreator;
}

export function publicCreatorTag(username: string) {
  return `public-creator:${username.toLowerCase()}`;
}

export const getCreatorByUsername = cache((rawUsername: string) => {
  const username = rawUsername.toLowerCase();

  return unstable_cache(findPublicCreator, ["public-creator"], {
    tags: [publicCreatorTag(username)],
    revalidate: 60,
  })(username);
});
