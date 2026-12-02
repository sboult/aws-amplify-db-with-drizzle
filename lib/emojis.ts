export const EMOJIS = [
  "😀", "😂", "🥰", "😎", "🤩", "🥳", "🤔", "😴",
  "😭", "🤯", "🫠", "👀", "❤️", "🔥", "✨", "🎉",
  "🚀", "🌈", "🌻", "🍀", "☕", "🍕", "🐱", "🐶",
] as const;

// Use the bundled glyph when the platform prefers its own emoji presentation.
export function emojiGlyph(emoji: string) {
  return emoji.replaceAll("\uFE0F", "");
}

export type EmojiCount = { emoji: string; count: number };

export function isEmoji(value: unknown): value is (typeof EMOJIS)[number] {
  return typeof value === "string" && (EMOJIS as readonly string[]).includes(value);
}
