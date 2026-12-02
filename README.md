# Emoji Cloud

A small demo using Next.js, AWS Amplify Gen 3, and Drizzle. Each browser session gets 10 emoji votes.

## Requirements

- Node.js 22.12+ and npm 10+.
- The latest AWS CLI v2 with `aws amplifygen3` available.
- Docker installed and running.

## Setup

From the project directory:

```bash
npm ci
aws amplifygen3 local init --type fullstack
aws amplifygen3 local run
```

Open the frontend URL printed by the CLI, usually `http://127.0.0.1:3000`.

Amplify starts the local database, applies the migrations, and runs Next.js. No `.env` file or database credentials are needed.

## Local development

For subsequent runs:

```bash
aws amplifygen3 local run
```

Edit the app while it runs; Next.js reloads your changes. Use this command instead of `npm run dev` so the app receives its database configuration.

Press `Ctrl+C` to stop the dev server. To stop the backend containers while keeping their data:

```bash
aws amplifygen3 local stop
```

To demonstrate a broken release and recovery, follow the [rollback walkthrough](docs/rollback-demo.md).

## Reset votes

Set `EMOJI_ADMIN_PASSWORD` to a strong random password. For local development, put it in `.env.local` and restart the dev server. For production, enter it at the hidden prompt and redeploy:

```bash
aws amplifygen3 var set EMOJI_ADMIN_PASSWORD --secret --env production
```

Open `/admin`, enter the password, and click **Clear all votes** to empty the cloud and restart each browser's 10-vote allowance.
