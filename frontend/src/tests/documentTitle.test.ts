import { describe, it, expect } from "vitest";
import {
  DEFAULT_PDF_TITLE,
  DEFAULT_MINDMAP_TITLE,
  extractDocumentTitle,
  isGenericDocumentTitle,
} from "../utils/documentTitle";

describe("documentTitle utils", () => {
  it("exports expected default titles", () => {
    expect(DEFAULT_PDF_TITLE).toBe("Manual do PrintWeb");
    expect(DEFAULT_MINDMAP_TITLE).toBe("Mapa Mental - React Hooks");
  });

  it("extracts plain text from <h1>", () => {
    expect(extractDocumentTitle("<h1>Sistema Cardiovascular</h1>")).toBe(
      "Sistema Cardiovascular"
    );
  });

  it("strips nested HTML tags and attributes inside <h1>", () => {
    expect(
      extractDocumentTitle(
        '<h1 class="title" style="color:red"><span>Revolução</span> Industrial</h1>'
      )
    ).toBe("Revolução Industrial");
  });

  it("decodes basic HTML entities, collapses whitespace, and caps at 90 chars", () => {
    const longTitle = "A".repeat(120);
    expect(
      extractDocumentTitle(
        `<h1>  Fisica &amp; Quimica:&nbsp;&quot;Leis&quot; &#39;Basicas&#39; &lt;1&gt;  </h1>`
      )
    ).toBe(`Fisica & Quimica: "Leis" 'Basicas' <1>`);
    expect(extractDocumentTitle(`<h1>${longTitle}</h1>`)).toHaveLength(90);
  });

  it("falls back to <title> when <h1> is absent or ignored", () => {
    expect(
      extractDocumentTitle(
        "<html><head><title>Leis de Newton</title></head><body><p>Conteúdo</p></body></html>"
      )
    ).toBe("Leis de Newton");

    expect(
      extractDocumentTitle(
        "<html><head><title>Leis de Newton</title></head><body><h1>PrintWeb</h1></body></html>"
      )
    ).toBe("Leis de Newton");
  });

  it("ignores generic <title> values and returns null", () => {
    expect(
      extractDocumentTitle(
        "<html><head><title>Material de Estudo</title></head><body><p>Texto</p></body></html>"
      )
    ).toBeNull();

    expect(
      extractDocumentTitle(
        "<html><head><title>Manual do PrintWeb - Como Usar</title></head><body></body></html>"
      )
    ).toBeNull();
  });

  it("identifies generic and custom document titles correctly", () => {
    expect(isGenericDocumentTitle("Ficha de Estudos - Ciclo de Krebs")).toBe(true);
    expect(isGenericDocumentTitle("Manual do PrintWeb")).toBe(true);
    expect(isGenericDocumentTitle("Nova Ficha de Estudos")).toBe(true);
    expect(isGenericDocumentTitle("  ")).toBe(true);
    expect(isGenericDocumentTitle("")).toBe(true);
    expect(isGenericDocumentTitle("Sistema Cardiovascular")).toBe(false);
  });
});
