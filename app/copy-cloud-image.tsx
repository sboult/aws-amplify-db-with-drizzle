"use client";

import { useEffect, useState } from "react";
import { CLOUD_HEIGHT, CLOUD_WIDTH, type CloudEmoji } from "@/lib/cloud";
import { emojiGlyph } from "@/lib/emojis";

async function renderCloudPng(cloud: readonly CloudEmoji[], voteTotal: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const scale = 2;
  const cloudTop = 40;
  const height = CLOUD_HEIGHT + cloudTop + 12;
  canvas.width = CLOUD_WIDTH * scale;
  canvas.height = height * scale;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create a canvas.");
  const theme = getComputedStyle(document.documentElement);
  const emojiFont = theme.getPropertyValue("--emoji-font").trim();
  const glyphs = cloud.map((row) => ({ ...row, glyph: emojiGlyph(row.emoji) }));
  await document.fonts.load(`48px ${emojiFont}`, glyphs.map(({ glyph }) => glyph).join("")).catch(() => []);

  context.scale(scale, scale);
  context.fillStyle = theme.backgroundColor;
  context.fillRect(0, 0, CLOUD_WIDTH, height);
  context.textBaseline = "middle";
  context.fillStyle = theme.getPropertyValue("--text").trim();
  context.font = "600 20px Arial, sans-serif";
  context.fillText("Emoji cloud", 24, 28);
  context.textAlign = "right";
  context.fillStyle = theme.getPropertyValue("--muted").trim();
  context.font = "14px Arial, sans-serif";
  context.fillText(voteTotal, CLOUD_WIDTH - 24, 28);

  context.textAlign = "center";
  for (const { x, y, size, glyph } of glyphs) {
    context.font = `${size}px ${emojiFont}`;
    context.fillText(glyph, x, y + cloudTop);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not encode the PNG."));
    }, "image/png");
  });
}

const labels = {
  idle: "Copy image",
  copying: "Copying…",
  copied: "Copied!",
  failed: "Copy failed. Retry",
  unavailable: "Copy unavailable",
};

export function CopyCloudImage({ cloud, voteTotal }: { cloud: readonly CloudEmoji[]; voteTotal: string }) {
  const [status, setStatus] = useState<keyof typeof labels>("idle");

  useEffect(() => {
    if (status !== "copied") return;
    const timeout = setTimeout(() => setStatus("idle"), 2500);
    return () => clearTimeout(timeout);
  }, [status]);

  const disabled = status === "copying" || status === "unavailable";
  async function copyImage() {
    if (disabled) return;
    const clipboard = navigator.clipboard;
    if (!clipboard?.write || typeof ClipboardItem === "undefined") {
      setStatus("unavailable");
      return;
    }

    setStatus("copying");
    try {
      const png = renderCloudPng(cloud, voteTotal);
      // Start the write during the click so Safari can accept the PNG once it is ready.
      await Promise.all([
        png,
        (async () => clipboard.write([new ClipboardItem({ "image/png": png })]))(),
      ]);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="copy-cloud-image">
      <button type="button" aria-disabled={disabled} onClick={() => void copyImage()}>{labels[status]}</button>
      <span className="sr-only" role="status">{status === "copied" ? "Cloud image copied to clipboard." : status !== "idle" ? labels[status] : ""}</span>
    </div>
  );
}
