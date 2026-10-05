import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadPdf, triggerPrint } from '../services/printService';
import { createPdfDownload, savePdfBlob } from '../services/pdfDownload';
vi.mock('../services/pdfDownload', () => ({ createPdfDownload: vi.fn(), savePdfBlob: vi.fn() }));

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
    triggerPrint(options());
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

  it('downloads a PDF blob without opening a popup or printing', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const blob = new Blob(['%PDF-test'], { type: 'application/pdf' });
    vi.mocked(createPdfDownload).mockResolvedValue(blob);
    const config = options();
    await downloadPdf(config);
    expect(open).not.toHaveBeenCalled();
    expect(print).not.toHaveBeenCalled();
    expect(savePdfBlob).toHaveBeenCalledWith(blob, 'Documento');
    expect(config.showToast).toHaveBeenLastCalledWith(expect.stringContaining('Download iniciado'), 'success');
  });

  it('reports generation failure and allows a new attempt', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(createPdfDownload).mockRejectedValueOnce(new Error('offline'));
    const config = options();
    await downloadPdf(config);
    expect(config.showToast).toHaveBeenLastCalledWith(expect.stringContaining('Não foi possível'), 'error');
    vi.mocked(createPdfDownload).mockResolvedValueOnce(new Blob(['%PDF']));
    await downloadPdf(config);
    expect(config.showToast).toHaveBeenLastCalledWith(expect.stringContaining('Download iniciado'), 'success');
  });
});
