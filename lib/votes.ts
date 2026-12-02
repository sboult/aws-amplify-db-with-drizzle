export const VOTE_LIMIT = 10;

// The cookie holds only a shared database generation and a vote count.
// A marker from before a database reset does not spend this session's votes.
export function votesUsed(cookie: string | undefined, generation: string): number {
  if (cookie === generation) return 1; // Preserve votes from the one-vote version.
  const [database, count, extra] = (cookie ?? "").split(".");
  if (database !== generation || extra !== undefined || !/^\d+$/.test(count ?? "")) return 0;
  return Math.min(VOTE_LIMIT, Number(count));
}
