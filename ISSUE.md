# Recover the emoji cloud after PR #2

PR #2 (`d6b736d`) replaced 💩 with 🌻 in the catalog. A saved 💩 vote count still reaches the SVG `<title>`, where `emojiName` throws when the catalog entry is missing.

## Roll back production

From the repo root, run this if the last good build (`22c36b5`) is the previous successful production deployment:

```sh
aws amplifygen3 rollback --env production
aws amplifygen3 deployment get --env production
```

Amplify switches to the existing build without rebuilding. Check that `/` and `/ssr` render on the production URL and that the footer shows `22c36b5`. To select that build explicitly, use `aws amplifygen3 deployment list --env production`, then `aws amplifygen3 deployment promote --id <good-deployment-id> --env production`.

## Fix forward

Derive the `Emoji` type from the catalog and validate database rows with `isEmoji` before passing them to the cloud or API. `emojiName` then requires a catalog emoji. In preview, leave a stale 💩 row alongside a valid vote and check that `/`, `/ssr`, and `GET /api/emojis` show only the valid vote.

## Clean up production data

Once the TypeScript fix is live, run `aws amplifygen3 db connect --env production`. Remove counts for every glyph outside the fixed release’s catalog.

```sql
BEGIN;

DELETE FROM public.emoji_counts
WHERE emoji NOT IN (
  '😀', '😂', '🥰', '😎', '🤩', '🥳', '🤔', '😴',
  '😭', '🤯', '🫠', '👀', '❤️', '🔥', '✨', '🎉',
  '🚀', '🌈', '🌻', '🍀', '☕', '🍕', '🐱', '🐶'
)
RETURNING emoji, count;
```

Review the returned rows, then run `COMMIT;` if they match the intended cleanup or `ROLLBACK;` to discard the deletion.
