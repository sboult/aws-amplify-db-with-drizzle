import { EmojiCloudPage } from "./emoji-cloud-page";

// The first HTML response includes the current cloud and this browser's vote budget.
export const instant = false;

export default function Home() {
  return <EmojiCloudPage />;
}
