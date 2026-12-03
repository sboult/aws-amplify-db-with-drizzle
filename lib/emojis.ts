const EMOJI_CATALOG = [
  { emoji: "😀", name: "Grinning face" },
  { emoji: "😂", name: "Face with tears of joy" },
  { emoji: "🥰", name: "Smiling face with hearts" },
  { emoji: "😎", name: "Smiling face with sunglasses" },
  { emoji: "🤩", name: "Star-struck" },
  { emoji: "🥳", name: "Partying face" },
  { emoji: "🤔", name: "Thinking face" },
  { emoji: "😴", name: "Sleeping face" },
  { emoji: "😭", name: "Loudly crying face" },
  { emoji: "🤯", name: "Exploding head" },
  { emoji: "🫠", name: "Melting face" },
  { emoji: "👀", name: "Eyes" },
  { emoji: "❤️", name: "Red heart" },
  { emoji: "🔥", name: "Fire" },
  { emoji: "✨", name: "Sparkles" },
  { emoji: "🎉", name: "Party popper" },
  { emoji: "🚀", name: "Rocket" },
  { emoji: "🌈", name: "Rainbow" },
  { emoji: "💩", name: "Pile of poo" },
  { emoji: "🍀", name: "Four-leaf clover" },
  { emoji: "☕", name: "Hot beverage" },
  { emoji: "🍕", name: "Pizza" },
  { emoji: "🐱", name: "Cat face" },
  { emoji: "🐶", name: "Dog face" },
] as const;

export const EMOJIS = EMOJI_CATALOG.map(({ emoji }) => emoji);

const emojiByGlyph = Object.fromEntries(EMOJI_CATALOG.map((entry) => [entry.emoji, entry]));

export function emojiName(emoji: string) {
  return emojiByGlyph[emoji].name;
}

// Use the bundled glyph when the platform prefers its own emoji presentation.
export function emojiGlyph(emoji: string) {
  return emoji.replaceAll("\uFE0F", "");
}

export type EmojiCount = { emoji: string; count: number };

export function isEmoji(value: unknown): value is (typeof EMOJIS)[number] {
  return typeof value === "string" && (EMOJIS as readonly string[]).includes(value);
}
