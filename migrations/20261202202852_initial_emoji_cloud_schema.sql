-- Public aggregate counts without individual submissions or identities.
CREATE TABLE public.emoji_counts (
  emoji varchar(16) PRIMARY KEY,
  count bigint NOT NULL DEFAULT 0,
  CONSTRAINT emoji_count_nonnegative CHECK (count >= 0)
);

ALTER TABLE public.emoji_counts ENABLE ROW LEVEL SECURITY;
CREATE POLICY emoji_counts_public_read ON public.emoji_counts
  FOR SELECT TO anon, authenticated USING (true);
GRANT SELECT ON public.emoji_counts TO anon, authenticated;

-- A new database generation lets browsers start with a fresh vote budget.
CREATE TABLE public.emoji_cloud_state (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  generation uuid NOT NULL DEFAULT gen_random_uuid()
);

INSERT INTO public.emoji_cloud_state (singleton) VALUES (true);

ALTER TABLE public.emoji_cloud_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.emoji_cloud_state FROM anon, authenticated;
