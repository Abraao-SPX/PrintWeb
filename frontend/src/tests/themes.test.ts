import { describe, it, expect } from "vitest";
import { THEME_CONFIGS, FORMAT_THEMES } from "../themes";

describe("Themes and AI Prompts Specification", () => {
  const themeKeys = Object.keys(THEME_CONFIGS);

  it("should have all expected themes configured", () => {
    expect(themeKeys).toContain("classic");
    expect(themeKeys).toContain("minimalist");
    expect(themeKeys).toContain("executive");
    expect(themeKeys).toContain("editorial");
    expect(themeKeys).toContain("editorial-warm");
    expect(themeKeys).toContain("notebook");
    expect(themeKeys).toContain("timeline");
    expect(themeKeys).toContain("mindmap");
    expect(themeKeys).toContain("mindmap-editorial");
  });

  it("should expose editorial-warm and mindmap-editorial in FORMAT_THEMES", () => {
    expect(FORMAT_THEMES.pdf.some((t) => t.value === "editorial-warm")).toBe(true);
    expect(FORMAT_THEMES.mindmap.some((t) => t.value === "mindmap-editorial")).toBe(true);
  });

  it("should ensure editorial is an alias for executive", () => {
    expect(THEME_CONFIGS.editorial).toBe(THEME_CONFIGS.executive);
  });

  it("should NOT contain any instructions to inject <div class=\"pagebreak\"></div> in AI prompts", () => {
    for (const [key, config] of Object.entries(THEME_CONFIGS)) {
      expect(config.prompt).not.toContain('<div class="pagebreak"></div> para');
      expect(config.prompt).not.toContain('para forçar quebras de página');
      // All prompts must explicitly forbid or guide away from artificial page breaks
      expect(config.prompt).toMatch(/NUNCA insira quebras de página artificiais|Não insira quebras|fluir naturalmente/i);
    }
  });

  it("should NOT reference deprecated wkhtmltopdf in AI prompts", () => {
    for (const [key, config] of Object.entries(THEME_CONFIGS)) {
      expect(config.prompt).not.toContain("wkhtmltopdf");
    }
  });

  it("should define @media print without conflicting body margins/paddings across all themes", () => {
    for (const [key, config] of Object.entries(THEME_CONFIGS)) {
      expect(config.css).toContain("@media print");
      expect(config.css).toContain("margin: 0 !important");
      expect(config.css).toContain("padding: 0 !important");
    }
  });

  it("should define styles for callout boxes (.info, .warn, .crit, .card) and tables", () => {
    for (const [key, config] of Object.entries(THEME_CONFIGS)) {
      expect(config.css).toContain(".info");
      expect(config.css).toContain(".warn");
      expect(config.css).toContain(".crit");
      expect(config.css).toContain(".card");
      expect(config.css).toContain("table");
    }
  });

  it("should fix timeline h1 transparent text in print", () => {
    const timelineCss = THEME_CONFIGS.timeline.css;
    expect(timelineCss).toContain("-webkit-text-fill-color: #0f172a !important");
  });

  it("should remove notebook absolute lines in print", () => {
    const notebookCss = THEME_CONFIGS.notebook.css;
    expect(notebookCss).toContain("body::before, body::after");
    expect(notebookCss).toContain("display: none !important");
  });
});
