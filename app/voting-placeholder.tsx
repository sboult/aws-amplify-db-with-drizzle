import { EMOJIS } from "@/lib/emojis";

export function VotingPlaceholder({ loading = false }: { loading?: boolean }) {
  return (
    <section className="voting-picker voting-placeholder" aria-label="Emoji voting">
      <abbr className="frame-label" title="Client-side rendering">CSR</abbr>
      <div aria-hidden="true">
        <div className="emoji-grid">
          {EMOJIS.map((emoji) => <span key={emoji} />)}
        </div>
        <div className="status" />
      </div>
      {loading && (
        <div className="voting-placeholder-message voting-loading" role="status">
          <span className="voting-spinner" aria-hidden="true" />
          <p>Loading picker…</p>
        </div>
      )}
      <div className="voting-placeholder-message">
        <p className="voting-render-label">{loading ? "JavaScript required" : "SSR mode"}</p>
        <p>{loading
          ? "Enable JavaScript and reload to use the picker."
          : "This view skips the client-rendered picker. Select Back to voting to use it."}</p>
        <p>The cloud and vote total are rendered on the server.</p>
      </div>
    </section>
  );
}
