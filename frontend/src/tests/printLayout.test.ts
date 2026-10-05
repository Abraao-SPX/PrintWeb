import { describe, expect, it } from 'vitest';
import { buildPrintDocument, preparePrintContent } from '../services/printLayout';

const manualBreak = '<div class="pagebreak" data-pagebreak="true"><button>Excluir</button></div>';
const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');

describe('print content', () => {
  it('uses automatic pagination for imported section breaks without losing text', () => {
    const original = '<h2>Primeira</h2><p>Texto A</p><div class="pagebreak"></div><h2>Segunda</h2><p>Texto B</p>';
    const doc = parse(preparePrintContent(original));
    expect(doc.querySelector('.pagebreak')).toBeNull();
    expect(doc.body.textContent).toBe('PrimeiraTexto ASegundaTexto B');
    expect(original).toContain('pagebreak');
  });

  it('retains deliberate editor breaks and removes their controls', () => {
    const doc = parse(preparePrintContent(`<p>Antes</p>${manualBreak}<p>Depois</p>`));
    expect(doc.querySelectorAll('.pagebreak')).toHaveLength(1);
    expect(doc.querySelector('button')).toBeNull();
  });

  it('removes leading, trailing and duplicate breaks including empty control paragraphs', () => {
    const doc = parse(preparePrintContent(`${manualBreak}<p><br></p><p>Antes</p>${manualBreak}${manualBreak}<p>Depois</p>${manualBreak}<p><br></p>`));
    expect(doc.querySelectorAll('.pagebreak')).toHaveLength(1);
    expect(doc.body.textContent).toBe('AntesDepois');
    expect(doc.body.lastElementChild?.textContent).toBe('Depois');
  });

  it('retains separate landscape maps and image-only pages', () => {
    const doc = parse(preparePrintContent('<img src="first.png"><div class="pagebreak"></div><img src="second.png">', true));
    expect(doc.querySelectorAll('.pagebreak')).toHaveLength(1);
    expect(doc.querySelectorAll('img')).toHaveLength(2);
  });

  it('extracts the body and strips editor decorations and executable HTML', () => {
    const doc = parse(preparePrintContent('<html><head><title>Original</title><style>p{font-size:1px}</style></head><body><div id="page-guides-container">Guia</div><p class="a4-collision-warning" onclick="alert(1)">Conteúdo</p><script>alert(1)</script></body></html>'));
    expect(doc.body.textContent).toBe('Conteúdo');
    expect(doc.querySelector('script, style, [onclick], .a4-collision-warning')).toBeNull();
  });

  it('escapes the document title and preserves theme typography', () => {
    const doc = parse(buildPrintDocument({ title: '</title><script>alert(1)</script>', css: 'body { font-size: 11pt; }', html: '<p>Texto</p>' }));
    expect(doc.title).toBe('</title><script>alert(1)</script>');
    expect(doc.querySelector('script')).toBeNull();
    expect(doc.querySelector('style')?.textContent).toContain('font-size: 11pt');
  });

  it('removes unnecessary empty paragraphs at start, end and between sections that cause blank pages', () => {
    const htmlWithEmptyParagraphs = '<p><br></p><p>&nbsp;</p><h2>Título</h2><p>Conteúdo</p><p><br></p><p><br></p><p>Mais Conteúdo</p><p><br></p>';
    const cleaned = preparePrintContent(htmlWithEmptyParagraphs);
    const doc = parse(cleaned);
    expect(doc.querySelectorAll('p')).toHaveLength(2);
    expect(doc.body.firstElementChild?.tagName).toBe('H2');
    expect(doc.body.lastElementChild?.textContent).toBe('Mais Conteúdo');
  });
});

describe('getPrintCss rules', () => {
  it('configures A4 paged media sizes and margins for portrait and landscape', async () => {
    const { getPrintCss } = await import('../services/printLayout');
    const portraitCss = getPrintCss(false);
    expect(portraitCss).toContain('@page { size: A4 portrait; margin: 10mm 12mm 8mm 12mm; }');

    const landscapeCss = getPrintCss(true);
    expect(landscapeCss).toContain('@page { size: A4 landscape; margin: 10mm 12mm 8mm 12mm; }');
  });

  it('ensures callout boxes, cards, blockquotes and codewraps avoid break inside', async () => {
    const { getPrintCss } = await import('../services/printLayout');
    const css = getPrintCss();
    expect(css).toContain('.info, .warn, .crit, .card, .what, blockquote, .codewrap');
    expect(css).toMatch(/\.info[^}]*break-inside:\s*avoid\s*!important/);
    expect(css).toMatch(/\.info[^}]*page-break-inside:\s*avoid\s*!important/);
  });

  it('ensures headings never orphan with break-after avoid and avoid internal breaks', async () => {
    const { getPrintCss } = await import('../services/printLayout');
    const css = getPrintCss();
    expect(css).toMatch(/h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6[^}]*break-after:\s*avoid\s*!important/);
    expect(css).toMatch(/h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6[^}]*break-inside:\s*avoid\s*!important/);
  });

  it('controls orphans and widows on paragraphs and lists', async () => {
    const { getPrintCss } = await import('../services/printLayout');
    const css = getPrintCss();
    expect(css).toMatch(/p,\s*li[^}]*orphans:\s*2/);
    expect(css).toMatch(/p,\s*li[^}]*widows:\s*2/);
  });

  it('ensures table rows (tr) never break inside', async () => {
    const { getPrintCss } = await import('../services/printLayout');
    const css = getPrintCss();
    expect(css).toMatch(/tr[^}]*break-inside:\s*avoid\s*!important/);
  });
});

describe('content preservation regressions', () => {
  it('keeps a deliberate break between bare text nodes', () => {
    const doc = parse(preparePrintContent('Antes<div class="pagebreak" data-pagebreak="true"></div>Depois'));
    expect(doc.querySelectorAll('.pagebreak')).toHaveLength(1);
    expect(doc.body.textContent).toBe('AntesDepois');
  });

  it('does not delete text inside imported pagebreak wrappers', () => {
    for (const manual of ['', 'data-pagebreak="true"']) {
      const doc = parse(preparePrintContent(`<p>Antes</p><div class="pagebreak" ${manual}><p>Não apagar</p></div>`));
      expect(doc.body.textContent).toBe('AntesNão apagar');
      expect(doc.querySelectorAll('.pagebreak')).toHaveLength(manual ? 1 : 0);
    }
  });
});
