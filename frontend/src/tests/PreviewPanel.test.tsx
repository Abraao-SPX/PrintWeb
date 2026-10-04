import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import React from 'react';
import { PreviewPanel } from '../components/preview/PreviewPanel';

describe('PreviewPanel Component', () => {
  afterEach(() => {
    cleanup();
  });

  const defaultProps = {
    mobileView: 'preview' as const,
    previewExpanded: false,
    setPreviewExpanded: vi.fn(),
    selectedFormat: 'pdf' as const,
    triggerPrint: vi.fn(),
    downloadPdf: vi.fn(),
    downloadImage: vi.fn(),
    downloadMarkdown: vi.fn(),
    savePdfDocument: vi.fn(),
    execIframeCommand: vi.fn(),
    triggerImageUpload: vi.fn(),
    iframeRef: React.createRef<HTMLIFrameElement>(),
    previewRefreshKey: 0,
    selectedTheme: 'classic',
    getBaseIframeHtml: () => '<html><body>Preview</body></html>',
    pageCount: 3,
    insertPageBreak: vi.fn(),
  };

  it('renders action buttons with clear labels and tooltips', () => {
    render(<PreviewPanel {...defaultProps} />);

    const printBtn = screen.getByRole('button', { name: /imprimir documento/i });
    expect(printBtn).toBeTruthy();
    expect(printBtn.getAttribute('title')).toContain('A4 / Impressora');

    const pdfBtn = screen.getByRole('button', { name: /exportar como pdf/i });
    expect(pdfBtn).toBeTruthy();
    expect(pdfBtn.getAttribute('title')).toContain('PDF vetorial');

    const breakBtn = screen.getByRole('button', { name: /inserir quebra de página a4/i });
    expect(breakBtn).toBeTruthy();

    const pageCountBadge = screen.getByText(/3 folhas A4/i);
    expect(pageCountBadge).toBeTruthy();
    expect(pageCountBadge.getAttribute('title')).toContain('267mm');
  });

  it('synchronously triggers print, pdf download, and page break insertion', () => {
    const triggerPrintMock = vi.fn();
    const downloadPdfMock = vi.fn();
    const insertPageBreakMock = vi.fn();

    render(
      <PreviewPanel
        {...defaultProps}
        triggerPrint={triggerPrintMock}
        downloadPdf={downloadPdfMock}
        insertPageBreak={insertPageBreakMock}
      />
    );

    const printBtn = screen.getByRole('button', { name: /imprimir documento/i });
    fireEvent.click(printBtn);
    expect(triggerPrintMock).toHaveBeenCalledTimes(1);

    const pdfBtn = screen.getByRole('button', { name: /exportar como pdf/i });
    fireEvent.click(pdfBtn);
    expect(downloadPdfMock).toHaveBeenCalledTimes(1);

    const breakBtn = screen.getByRole('button', { name: /inserir quebra de página a4/i });
    fireEvent.click(breakBtn);
    expect(insertPageBreakMock).toHaveBeenCalledTimes(1);
  });
});
