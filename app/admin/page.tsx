import { createHash, timingSafeEqual } from "node:crypto";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { resetEmojiCloud } from "@/lib/emoji-cloud";

export const instant = false;
export const metadata = { title: "Emoji Cloud Admin", robots: { index: false, follow: false } };

async function resetVotes(form: FormData) {
  "use server";

  const expected = process.env.EMOJI_ADMIN_PASSWORD;
  if (!expected) notFound();

  const password = form.get("password");
  if (typeof password !== "string" || !timingSafeEqual(
    createHash("sha256").update(password).digest(),
    createHash("sha256").update(expected).digest(),
  )) {
    redirect("/admin?reset=invalid");
  }

  try {
    await resetEmojiCloud();
  } catch (error) {
    console.error("Could not reset emoji votes.", error instanceof Error ? error.name : "UnknownError");
    redirect("/admin?reset=failed");
  }
  redirect("/admin?reset=done");
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const { reset } = await searchParams;
  if (!process.env.EMOJI_ADMIN_PASSWORD) notFound();

  return (
    <main>
      <h1>Reset emoji votes</h1>
      <p className="description">This clears all votes and gives each browser 10 new votes.</p>
      <form action={resetVotes} className="grid max-w-sm gap-3 text-sm">
        <label htmlFor="admin-password">Admin password</label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          className="rounded-md border border-neutral-400 px-3 py-2"
          required
        />
        <button type="submit" className="w-fit cursor-pointer rounded-md bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800">
          Clear all votes
        </button>
      </form>
      {reset === "done" && <p className="status" role="status">All votes cleared.</p>}
      {reset === "invalid" && <p className="error" role="alert">Incorrect password.</p>}
      {reset === "failed" && <p className="error" role="alert">Could not clear votes. Try again.</p>}
      <Link href="/" className="mt-6 inline-block text-sm text-blue-700 underline">Back to emoji cloud</Link>
    </main>
  );
}
