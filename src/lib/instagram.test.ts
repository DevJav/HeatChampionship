import { describe, expect, it } from "vitest";
import { clip, igFileName, igImageUrl, parseIgParams } from "./instagram";

describe("parseIgParams", () => {
  it("falls back to defaults", () => {
    expect(parseIgParams(new URLSearchParams("plantilla=nope&formato=x&diapo=abc"))).toMatchObject({
      plantilla: "proxima",
      formato: "post",
      diapo: 0,
    });
  });

  it("keeps the slide within the template's carousel", () => {
    expect(parseIgParams(new URLSearchParams("plantilla=resultados&diapo=1")).diapo).toBe(1);
    expect(parseIgParams(new URLSearchParams("plantilla=resultados&diapo=9")).diapo).toBe(1);
    expect(parseIgParams(new URLSearchParams("plantilla=piloto&diapo=1")).diapo).toBe(0);
  });

  it("trims text and drops empty values", () => {
    const params = parseIgParams(new URLSearchParams("plantilla=anuncio&titulo=%20Hola%20&texto="));
    expect(params.titulo).toBe("Hola");
    expect(params.texto).toBeUndefined();
  });
});

describe("igImageUrl", () => {
  it("round-trips through parseIgParams, leaving defaults out", () => {
    const url = igImageUrl({ plantilla: "resultados", formato: "historia", carrera: "abc", diapo: 1 });
    expect(url).toBe("/admin/instagram/imagen?plantilla=resultados&formato=historia&carrera=abc&diapo=1");
    expect(parseIgParams(new URLSearchParams(url.split("?")[1]))).toMatchObject({ plantilla: "resultados", formato: "historia", carrera: "abc", diapo: 1 });
    expect(igImageUrl({ plantilla: "proxima", formato: "post", diapo: 0 }, { download: true })).toBe("/admin/instagram/imagen?plantilla=proxima&descargar=1");
  });
});

describe("igFileName", () => {
  it("names the file after the template, subject, format and slide", () => {
    expect(igFileName(parseIgParams(new URLSearchParams("plantilla=resultados&diapo=1")), "Gran Bretaña")).toBe("heat-resultados-gran-bretana-2.png");
    expect(igFileName(parseIgParams(new URLSearchParams("plantilla=piloto&formato=historia")), "Fátima Racing")).toBe("heat-piloto-fatima-racing-historia.png");
  });
});

describe("clip", () => {
  it("cuts at a word with an ellipsis", () => {
    expect(clip("corto", 10)).toBe("corto");
    expect(clip("una frase bastante larga para cortar", 20)).toBe("una frase bastante…");
  });
});
