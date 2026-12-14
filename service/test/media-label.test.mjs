import { test } from "node:test";
import assert from "node:assert/strict";
import { mediaLabel } from "../../src/media-label.ts";

test("labels photos and videos with and without a caption", () => {
  assert.equal(mediaLabel({ imageMessage: {} }), "[Image]");
  assert.equal(mediaLabel({ imageMessage: { caption: "" } }), "[Image]");
  assert.equal(mediaLabel({ imageMessage: { caption: "Lab" } }), "[Image] Lab");
  assert.equal(mediaLabel({ videoMessage: {} }), "[Video]");
  assert.equal(mediaLabel({ videoMessage: { caption: "Demo" } }), "[Video] Demo");
});

test("labels documents by caption, then by file name", () => {
  const doc = { fileName: "a.pdf" };
  assert.equal(mediaLabel({ documentMessage: doc }), "[Document] a.pdf");
  assert.equal(mediaLabel({ documentMessage: { ...doc, caption: "Offer" } }), "[Document] Offer");
  assert.equal(mediaLabel({ documentMessage: {} }), "[Document]");
  assert.equal(
    mediaLabel({ documentWithCaptionMessage: { message: { documentMessage: { ...doc, caption: "Offer" } } } }),
    "[Document] Offer"
  );
});

test("returns null for other message types", () => {
  assert.equal(mediaLabel({ conversation: "hi" }), null);
  assert.equal(mediaLabel({ audioMessage: {} }), null);
});
