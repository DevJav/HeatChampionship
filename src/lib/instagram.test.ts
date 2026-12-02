import { describe, expect, it } from "vitest";
import { clip, igFileName, igImageUrl, isCustomBackground, parseIgParams } from "./instagram";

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

  it("carries the driver intro's design and hidden numbers", () => {
    const url = igImageUrl({ plantilla: "piloto", piloto: "ana", diseno: "cromo", sinresultados: true });
    expect(url).toBe("/admin/instagram/imagen?plantilla=piloto&piloto=ana&diseno=cromo&sinresultados=1");
    expect(parseIgParams(new URLSearchParams(url.split("?")[1]))).toMatchObject({ diseno: "cromo", sinresultados: true });
    expect(igImageUrl({ plantilla: "piloto", diseno: "foto", sinresultados: false })).toBe("/admin/instagram/imagen?plantilla=piloto");
    expect(parseIgParams(new URLSearchParams("diseno=raro")).diseno).toBe("foto");
  });
});

describe("igFileName", () => {
  it("names the file after the template, subject, format and slide", () => {
    expect(igFileName(parseIgParams(new URLSearchParams("plantilla=resultados&diapo=1")), "Gran Bretaña")).toBe("heat-resultados-gran-bretana-2.png");
    expect(igFileName(parseIgParams(new URLSearchParams("plantilla=piloto&formato=historia")), "Fátima Racing")).toBe("heat-piloto-fatima-racing-historia.png");
    expect(igFileName(parseIgParams(new URLSearchParams("plantilla=piloto&diseno=cromo")), "Ana")).toBe("heat-piloto-ana-cromo.png");
  });
});

describe("clip", () => {
  it("cuts at a word with an ellipsis", () => {
    expect(clip("corto", 10)).toBe("corto");
    expect(clip("una frase bastante larga para cortar", 20)).toBe("una frase bastante…");
  });
});

describe("isCustomBackground", () => {
  it("accepts only images uploaded from the panel", () => {
    expect(isCustomBackground("instagram/0b4c3a52-8f0e-4f6a-9a51-2f7c1d2e3b4a.webp")).toBe(true);
    expect(isCustomBackground("instagram/../users/x.webp")).toBe(false);
    expect(isCustomBackground("races/abc/0b4c3a52-8f0e-4f6a-9a51-2f7c1d2e3b4a.webp")).toBe(false);
    expect(isCustomBackground("bandera")).toBe(false);
    expect(isCustomBackground(undefined)).toBe(false);
  });
});
