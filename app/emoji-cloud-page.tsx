import { cookies } from "next/headers";
import { CLOUD_HEIGHT, CLOUD_WIDTH, layoutCloud } from "@/lib/cloud";
import { emojiGlyph, emojiName } from "@/lib/emojis";
import { readEmojiCloud, VOTE_CHOICES_COOKIE, VOTED_COOKIE } from "@/lib/emoji-cloud";
import { CopyCloudImage } from "./copy-cloud-image";
import { VotingPicker } from "./voting-picker";
import { VotingPlaceholder } from "./voting-placeholder";

// Build-time demo switch: rollback restores the earlier, working UI bundle.
const brokenCloud = process.env.NEXT_PUBLIC_ROLLBACK_DEMO === "broken";
const commit = process.env.NEXT_PUBLIC_GIT_COMMIT;

export async function EmojiCloudPage({ showProof = false }: { showProof?: boolean }) {
  const session = await cookies();
  const data = await readEmojiCloud(session.get(VOTED_COOKIE)?.value, session.get(VOTE_CHOICES_COOKIE)?.value).catch((error: unknown) => {
    console.error("Could not render the emoji cloud.", error instanceof Error ? error.name : "UnknownError");
    return null;
  });
  const total = data?.emojis.reduce((sum, row) => sum + row.count, 0) ?? 0;
  const voteTotal = `${total.toLocaleString("en-US")} ${total === 1 ? "vote" : "votes"}`;
  const cloud = layoutCloud(data?.emojis ?? []);
  const deployment = process.env.AMPLIFY_DEPLOYMENT_ID;

  return (
    <main>
      <header className="ssr-frame">
        <abbr className="frame-label" title="Server-side rendering">SSR</abbr>
        <h1>Emoji cloud</h1>
        <p className="mt-2 text-sm">Next.js SSR with Drizzle on AWS Amplify</p>
        <p className="description">Vote for any emoji to make it bigger in the cloud. You can vote for the same emoji more than once.</p>
      </header>
      {showProof ? (
        <VotingPlaceholder />
      ) : (
        <VotingPicker votesRemaining={data?.votesRemaining ?? null} voteChoices={data?.voteChoices ?? []} />
      )}
      <section className="cloud-section" aria-label="Shared emoji cloud">
        <abbr className="frame-label" title="React Server Components">RSC</abbr>
        <div className="cloud-tools">
          <details className="render-info">
            <summary aria-label="About server rendering" aria-describedby="cloud-render-description">
              <span aria-hidden="true">i</span>
            </summary>
            <p className="render-tooltip" id="cloud-render-description" role="tooltip">
              This Server Component reads vote totals with Drizzle. After a vote, Next.js refreshes the cloud without reloading the page.
            </p>
          </details>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- The proof needs a new document to apply its response headers. */}
          {showProof ? <a href="/">Back to voting</a> : <a href="/ssr">View without hydration</a>}
        </div>
        {brokenCloud || !data ? (
          <div className="cloud empty" role="alert">Cloud unavailable.</div>
        ) : cloud.length ? (
          <svg className="cloud" viewBox={`0 0 ${CLOUD_WIDTH} ${CLOUD_HEIGHT}`} role="img" aria-label={`Emoji cloud, ${voteTotal}. Larger emojis have more votes.`}>
            {cloud.map((row) => (
              <text key={row.emoji} x={row.x} y={row.y} fontSize={row.size} textAnchor="middle" dominantBaseline="central">
                <title>{`${emojiName(row.emoji)}: ${row.count} ${row.count === 1 ? "vote" : "votes"}`}</title>
                {emojiGlyph(row.emoji)}
              </text>
            ))}
          </svg>
        ) : (
          <div className="cloud empty">No votes yet.</div>
        )}
        {data && (
          <div className="cloud-tools">
            {!showProof && !brokenCloud && cloud.length > 0 && <CopyCloudImage cloud={cloud} voteTotal={voteTotal} />}
            <p className="total" style={{ marginInlineStart: "auto" }}>{voteTotal}</p>
          </div>
        )}
      </section>
      <footer className="ssr-frame">
        <abbr className="frame-label" title="Server-side rendering">SSR</abbr>
        <a href="https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html" target="_blank" rel="noopener noreferrer">AWS Amplify</a>
        {" + "}
        <a href="https://orm.drizzle.team/docs/overview" target="_blank" rel="noopener noreferrer">Drizzle</a>
        {" · "}
        <a href="https://github.com/sboult/aws-amplify-db-with-drizzle" target="_blank" rel="noopener noreferrer">Source code</a>
        {(commit || deployment) && (
          <p className="mt-2 font-mono text-xs">
            {commit && <span title={commit}>Git {commit.slice(0, 7)}</span>}
            {commit && deployment && " · "}
            {deployment && <span>Deploy {deployment}</span>}
          </p>
        )}
      </footer>
    </main>
  );
}
