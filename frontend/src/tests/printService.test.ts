import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadPdf, triggerPrint } from '../services/printService';

const options = () => ({
  themeConfig: { css: 'body { font-size: 11pt; }' }, selectedFormat: 'pdf' as const,
  htmlContent: '<h1>Documento</h1>', mindmapHtmlContent: '', title: 'Documento',
  showToast: vi.fn(), formatMindMapHTML: (html: string) => html,
  getCleanHtmlContent: (html: string) => html,
});
const tick = async () => { await new Promise(resolve => setTimeout(resolve, 0)); };
afterEach(() => vi.restoreAllMocks());

describe('native PDF export', () => {
  it('reports blocked popups without attempting an export', () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    const config = options();
    triggerPrint(config);
    expect(config.showToast).toHaveBeenCalledWith(expect.stringContaining('pop-ups'), 'error');
  });

  it('opens synchronously and waits for resources and fonts before printing', async () => {
    let loaded: () => void;
    let fontsReady: () => void;
    const printWindow = {
      closed: false, focus: vi.fn(), print: vi.fn(),
      document: {
        open: vi.fn(), write: vi.fn(), close: vi.fn(), readyState: 'loading',
        defaultView: { addEventListener: vi.fn((_type, fn) => { loaded = fn; }) },
        fonts: { ready: new Promise<void>(resolve => { fontsReady = resolve; }) },
      },
    };
    const open = vi.spyOn(window, 'open').mockReturnValue(printWindow as unknown as Window);
    downloadPdf(options());
    expect(open).toHaveBeenCalledOnce();
    expect(printWindow.document.write).toHaveBeenCalledWith(expect.stringContaining('<h1>Documento</h1>'));
    expect(printWindow.print).not.toHaveBeenCalled();
    loaded!();
    await tick();
    expect(printWindow.print).not.toHaveBeenCalled();
    fontsReady!();
    await tick();
    expect(printWindow.print).toHaveBeenCalledOnce();
  });

  it('notifies user appropriately when triggered directly or via PDF download', () => {
    const printWindow = {
      closed: false, focus: vi.fn(), print: vi.fn(),
      document: {
        open: vi.fn(), write: vi.fn(), close: vi.fn(), readyState: 'complete',
      },
    };
    vi.spyOn(window, 'open').mockReturnValue(printWindow as unknown as Window);

    const directConfig = options();
    triggerPrint(directConfig);
    expect(directConfig.showToast).toHaveBeenCalledWith(expect.stringContaining('impressão'), 'info');

    const pdfConfig = options();
    downloadPdf(pdfConfig);
    expect(pdfConfig.showToast).toHaveBeenCalledWith(expect.stringContaining('Salvar como PDF'), 'info');
  });
});
