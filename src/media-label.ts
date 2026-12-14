// Local addition: archive text for photos, videos and documents. Upstream
// dropped them when they had no caption. See service/README-local.md.
import type { proto } from "@whiskeysockets/baileys";

export function mediaLabel(message: proto.IMessage): string | null {
  const withText = (label: string, text?: string | null) =>
    text ? `${label} ${text}` : label;

  if (message.imageMessage) {
    return withText("[Image]", message.imageMessage.caption);
  }
  if (message.videoMessage) {
    return withText("[Video]", message.videoMessage.caption);
  }
  // WhatsApp wraps a document that has a caption in documentWithCaptionMessage.
  const doc =
    message.documentMessage ??
    message.documentWithCaptionMessage?.message?.documentMessage;
  if (doc) return withText("[Document]", doc.caption || doc.fileName);
  return null;
}
