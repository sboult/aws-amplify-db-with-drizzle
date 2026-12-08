import "server-only";
import { desc, sql } from "drizzle-orm";
import { emojiCloudState, emojiCounts, getDatabase } from "@/lib/db";
import { isEmoji } from "@/lib/emojis";
import { VOTE_LIMIT, votesUsed } from "@/lib/votes";

export const VOTED_COOKIE = "emoji_cloud_voted";
export const VOTE_CHOICES_COOKIE = "emoji_cloud_vote_choices";

export function readVoteChoices(marker: string | undefined, generation: string, used: number) {
  if (!marker || !used) return [];
  const [database, ...choices] = marker.split(".");
  return database === generation && choices.length <= used ? choices.filter(isEmoji) : [];
}

export async function lockCloudGeneration(db: Pick<Awaited<ReturnType<typeof getDatabase>>, "select">) {
  // A reset must wait for votes being recorded with the current generation.
  const [state] = await db.select().from(emojiCloudState).limit(1).for("share");
  if (!state) throw new Error("Missing cloud state.");
  return state.generation;
}

export async function readEmojiCloud(marker: string | undefined, choiceMarker?: string) {
  const db = await getDatabase();
  // Read the generation and counts from the same snapshot, even when there are no votes.
  const rows = await db.select({ generation: emojiCloudState.generation, emoji: emojiCounts })
    .from(emojiCloudState)
    .leftJoin(emojiCounts, sql`true`)
    .orderBy(desc(emojiCounts.count), emojiCounts.emoji);
  const [state] = rows;
  if (!state) throw new Error("Missing cloud state.");
  // Vote rows can outlive their catalog entries.
  const emojis = rows.flatMap(({ emoji: row }) => {
    if (!row || !isEmoji(row.emoji)) return [];
    return [{ emoji: row.emoji, count: row.count }];
  });
  const used = votesUsed(marker, state.generation);
  return {
    emojis,
    votesRemaining: VOTE_LIMIT - used,
    voteChoices: readVoteChoices(choiceMarker, state.generation, used),
  };
}

export async function resetEmojiCloud() {
  const db = await getDatabase();
  await db.transaction(async (tx) => {
    const [state] = await tx.update(emojiCloudState).set({ generation: sql`gen_random_uuid()` }).returning();
    if (!state) throw new Error("Missing cloud state.");
    await tx.delete(emojiCounts);
  });
}
