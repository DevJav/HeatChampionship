import { describe, expect, it } from "vitest";
import remarkParse from "remark-parse";
import { unified } from "unified";
import type { Root } from "mdast";
import { remarkRadio } from "./remark-radio";
import { remarkInterview } from "./remark-interview";

function parse(markdown: string) {
  const processor = unified().use(remarkParse).use(remarkRadio).use(remarkInterview);
  return processor.runSync(processor.parse(markdown)) as Root;
}

const marks = (tree: Root) => tree.children.map((node) => node.data?.hProperties ?? null);
const firstText = (tree: Root, index: number) => JSON.stringify(tree.children[index]).match(/"value":"([^"]*)"/)?.[1];

describe("remarkRadio", () => {
  it("marks a radio paragraph with its driver and removes the marker", () => {
    const tree = parse("Radio @Sakke: Mal rng, a la próxima será\n\nUn comentario.");
    expect(marks(tree)).toEqual([{ dataRadio: "sakke" }, null]);
    expect(firstText(tree, 0)).toBe("Mal rng, a la próxima será");
  });

  it("takes a quote starting with a radio marker as one radio of several paragraphs", () => {
    const tree = parse("> RADIO @hermilton: Primero.\n>\n> Segundo.");
    expect(marks(tree)).toEqual([{ dataRadio: "hermilton" }]);
    expect(firstText(tree, 0)).toBe("Primero.");
  });

  it("needs a driver and the start of the paragraph", () => {
    expect(marks(parse("Radio: nada\n\nTexto. Radio @ana: no\n\nRadiocasete @ana: no"))).toEqual([null, null, null]);
  });

  it("isn't taken for an interview answer", () => {
    const tree = parse("P: ¿Qué tal?\n\nRadio @ana: Bien");
    expect(tree.children[1].data?.hProperties).toEqual({ dataRadio: "ana" });
  });
});
