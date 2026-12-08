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
  { emoji: "🌻", name: "Sunflower" },
  { emoji: "🍀", name: "Four-leaf clover" },
  { emoji: "☕", name: "Hot beverage" },
  { emoji: "🍕", name: "Pizza" },
  { emoji: "🐱", name: "Cat face" },
  { emoji: "🐶", name: "Dog face" },
] as const;

type Emoji = (typeof EMOJI_CATALOG)[number]["emoji"];

export const EMOJIS = EMOJI_CATALOG.map(({ emoji }) => emoji);

const emojiNames = new Map<string, string>(EMOJI_CATALOG.map(({ emoji, name }) => [emoji, name]));

export function emojiName(emoji: Emoji) {
  return emojiNames.get(emoji) ?? emoji;
}

// Use the bundled glyph when the platform prefers its own emoji presentation.
export function emojiGlyph(emoji: string) {
  return emoji.replaceAll("\uFE0F", "");
}

export type EmojiCount = { emoji: Emoji; count: number };

export function isEmoji(value: unknown): value is Emoji {
  return typeof value === "string" && emojiNames.has(value);
}
