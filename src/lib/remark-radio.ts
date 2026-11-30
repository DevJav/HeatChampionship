import type { Blockquote, Paragraph, Root, RootContent } from "mdast";

/**
 * Team radio blocks for articles: a paragraph starting with `Radio @username: …`
 * shows that driver's radio line in a block in their car colour. A radio of
 * several paragraphs goes in a quote (`> Radio @username: …`).
 *
 * The marker is case-insensitive ("radio", "RADIO"); without a username it's an ordinary paragraph.
 */

const MARKER = /^radio\s+@([a-z0-9_](?:[a-z0-9_.]*[a-z0-9_])?)\s*:\s*/i;

/** Removes the marker at the start of a paragraph and returns the username, or null when there's none. */
function takeMarker(paragraph: Paragraph) {
  const first = paragraph.children[0];
  if (first?.type !== "text") return null;
  const match = MARKER.exec(first.value);
  if (!match) return null;
  first.value = first.value.slice(match[0].length);
  if (first.value === "") paragraph.children.shift();
  return match[1].toLowerCase();
}

/**
 * Remark plugin: marks top-level radio paragraphs and quotes with data-radio
 * (the username), which the renderer turns into a team radio block.
 * Run it before the mentions, so the marker's @username isn't turned into a link.
 */
export function remarkRadio() {
  return (tree: Root) => {
    for (const node of tree.children as RootContent[]) {
      const paragraph = node.type === "paragraph" ? node : node.type === "blockquote" && node.children[0]?.type === "paragraph" ? node.children[0] : null;
      const speaker = paragraph && takeMarker(paragraph);
      if (!speaker) continue;
      const target = node as Paragraph | Blockquote;
      target.data = { ...target.data, hProperties: { ...target.data?.hProperties, dataRadio: speaker } };
    }
  };
}
