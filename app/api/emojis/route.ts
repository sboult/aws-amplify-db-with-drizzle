import { sql } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { emojiCounts, getDatabase } from "@/lib/db";
import { lockCloudGeneration, readEmojiCloud, readVoteChoices, VOTE_CHOICES_COOKIE, VOTED_COOKIE } from "@/lib/emoji-cloud";
import { isEmoji } from "@/lib/emojis";
import { VOTE_LIMIT, votesUsed } from "@/lib/votes";

export async function GET(request: NextRequest) {
  try {
    const { emojis, votesRemaining } = await readEmojiCloud(request.cookies.get(VOTED_COOKIE)?.value);
    return json({ emojis, votesRemaining });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    requireSameOrigin(request);
    const body = await jsonBody(request);
    const choice = body.emoji;
    if (Object.keys(body).length !== 1 || !isEmoji(choice)) {
      throw new HttpError(400, "Choose one emoji from the palette.");
    }
    const db = await getDatabase();
    return await db.transaction(async (tx) => {
      const generation = await lockCloudGeneration(tx);
      const used = votesUsed(request.cookies.get(VOTED_COOKIE)?.value, generation);
      if (used >= VOTE_LIMIT) {
        return json({ error: "You have used all 10 votes for this browser session.", votesRemaining: 0 }, 409);
      }
      // One aggregate row per allowed emoji. Concurrent votes increment atomically.
      const [emoji] = await tx.insert(emojiCounts).values({ emoji: choice, count: 1 })
        .onConflictDoUpdate({
          target: emojiCounts.emoji,
          set: { count: sql`least(${emojiCounts.count} + 1, 1000000000)` },
        }).returning();
      const response = json({ emoji, votesRemaining: VOTE_LIMIT - used - 1 }, 201);
      const cookieOptions = {
        httpOnly: true,
        sameSite: "lax" as const,
        secure: (request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol).startsWith("https"),
        path: "/",
      };
      const choices = readVoteChoices(request.cookies.get(VOTE_CHOICES_COOKIE)?.value, generation, used);
      // Keep the vote-limit marker compatible with earlier deployments during a rollback.
      response.cookies.set(VOTED_COOKIE, `${generation}.${used + 1}`, cookieOptions);
      response.cookies.set(VOTE_CHOICES_COOKIE, [generation, ...choices, choice].join("."), cookieOptions);
      return response;
    });
  } catch (error) {
    return apiError(error);
  }
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function requireSameOrigin(request: NextRequest) {
  // Accept browser submissions only from this app's origin.
  // Next.js may normalize request.nextUrl's hostname to localhost in development.
  const protocol = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  const origin = `${protocol}://${request.headers.get("host")}`;
  if (request.headers.get("origin") !== origin) {
    throw new HttpError(403, "This request must come from the app.");
  }
}

async function jsonBody(request: NextRequest): Promise<Record<string, unknown>> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new HttpError(415, "Send JSON.");
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "Invalid JSON.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Expected a JSON object.");
  }
  return body as Record<string, unknown>;
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

function apiError(error: unknown) {
  if (error instanceof HttpError) return json({ error: error.message }, error.status);
  // Avoid returning database details or logging credentials and query parameters.
  console.error("Emoji request failed.", error instanceof Error ? error.name : "UnknownError");
  return json({ error: "Something went wrong. Please try again." }, 500);
}
