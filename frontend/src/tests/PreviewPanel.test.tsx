import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import React from 'react';
import { PreviewPanel } from '../components/preview/PreviewPanel';

const defaults = {
  mobileView: 'preview' as const, previewExpanded: false, setPreviewExpanded: vi.fn(),
  selectedFormat: 'pdf' as const, triggerPrint: vi.fn(), downloadPdf: vi.fn(),
  downloadImage: vi.fn(), downloadMarkdown: vi.fn(), savePdfDocument: vi.fn(),
  triggerImageUpload: vi.fn(), iframeRef: React.createRef<HTMLIFrameElement>(),
  previewRefreshKey: 0, selectedTheme: 'classic', getBaseIframeHtml: () => '<p>Preview</p>',
  pageCount: 3, insertPageBreak: vi.fn(),
};
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('preview toolbar', () => {
  it('shows only primary actions and keeps secondary actions in an accessible menu', () => {
    render(<PreviewPanel {...defaults} />);
    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.queryByRole('button', { name: /Markdown/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Mais ações' }));
    fireEvent.click(screen.getByRole('button', { name: 'Baixar Markdown' }));
    expect(defaults.downloadMarkdown).toHaveBeenCalledOnce();
    expect(screen.queryByRole('group', { name: 'Ações do documento' })).toBeNull();
  });

  it('keeps print and direct download separate and prevents duplicate downloads', async () => {
    let done: () => void;
    const download = vi.fn(() => new Promise<void>(resolve => { done = resolve; }));
    render(<PreviewPanel {...defaults} downloadPdf={download} />);
    fireEvent.click(screen.getByRole('button', { name: 'Baixar PDF' }));
    fireEvent.click(screen.getByRole('button', { name: 'Gerando PDF' }));
    expect(download).toHaveBeenCalledOnce();
    expect(defaults.triggerPrint).not.toHaveBeenCalled();
    done!();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Baixar PDF' }).hasAttribute('disabled')).toBe(false));
    fireEvent.click(screen.getByRole('button', { name: 'Imprimir documento' }));
    expect(defaults.triggerPrint).toHaveBeenCalledOnce();
  });

  it('closes on Escape and outside click and retains the manual page break action', () => {
    render(<PreviewPanel {...defaults} />);
    const more = screen.getByRole('button', { name: 'Mais ações' });
    fireEvent.click(more);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(more.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(more);
    fireEvent.click(more);
    fireEvent.pointerDown(document.body);
    expect(more.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(more);
    fireEvent.click(screen.getByRole('button', { name: 'Inserir quebra de página A4' }));
    expect(defaults.insertPageBreak).toHaveBeenCalledOnce();
  });
});
