import { describe, expect, it } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import React from 'react';
import { VisualEditor } from '../components/editor/VisualEditor';

describe('VisualEditor rich document HTML', () => {
  it('preserves callouts, their classes and tables', async () => {
    const content = `
      <div class="warn" style="border-width: 2px">
        <span class="tag">Atenção</span><p>Conteúdo importante</p>
      </div>
      <table class="lines">
        <thead><tr><th>Item</th><th>Descrição</th></tr></thead>
        <tbody><tr><td>A</td><td>Primeiro item</td></tr></tbody>
      </table>
    `;

    const { container } = render(<VisualEditor content={content} onChange={() => {}} />);

    await waitFor(() => {
      const warning = container.querySelector('.ProseMirror .warn');
      expect(warning).not.toBeNull();
      expect(warning?.getAttribute('style')).toContain('border-width: 2px');
      expect(warning?.querySelector('.tag')?.textContent).toBe('Atenção');
      expect(container.querySelector('table.lines')).not.toBeNull();
      expect(container.querySelectorAll('table.lines thead th')).toHaveLength(2);
      expect(container.querySelectorAll('table.lines td')).toHaveLength(2);
    });
  });

  it('preserves styled cards, tasks, images and mind-map connectors', async () => {
    const content = `
      <div style="border: 1px solid #e2e8f0; padding: 16px">
        <h3 style="color: #0f172a">Resumo</h3><p style="color: #475569">Conteúdo</p>
      </div>
      <ul style="list-style-type: none"><li><input type="checkbox" checked> Tarefa</li></ul>
      <div class="resizable-img-container img-left" style="width: 320px">
        <img src="data:image/png;base64,iVBORw0KGgo=" alt="Imagem do usuário">
      </div>
      <svg class="mindmap-connector" data-from="a" data-to="b">
        <line x1="10" y1="20" x2="30" y2="40" stroke="#0284c7" stroke-width="3"></line>
      </svg>
    `;

    const { container } = render(<VisualEditor content={content} onChange={() => {}} />);

    await waitFor(() => {
      const card = container.querySelector('.ProseMirror > div:not([class])');
      expect(card?.getAttribute('style')).toContain('padding: 16px');
      expect(card?.querySelector('h3')?.getAttribute('style')).toContain('color:');
      expect((container.querySelector('input[type="checkbox"]') as HTMLInputElement | null)?.checked).toBe(true);
      expect(container.querySelector('.resizable-img-container.img-left img')?.getAttribute('src'))
        .toBe('data:image/png;base64,iVBORw0KGgo=');
      expect(container.querySelector('svg.mindmap-connector')?.getAttribute('data-from')).toBe('a');
      expect(container.querySelector('svg.mindmap-connector line')?.getAttribute('stroke-width')).toBe('3');
    });
  });
});


describe('manual page breaks', () => {
  it('preserves the marker through editor serialization', async () => {
    const { Editor } = await import('@tiptap/core');
    const { default: StarterKit } = await import('@tiptap/starter-kit');
    const { documentHtmlExtensions } = await import('../components/editor/documentHtmlExtensions');
    const { preparePrintContent } = await import('../services/printLayout');
    const editor = new Editor({
      extensions: [StarterKit, ...documentHtmlExtensions],
      content: '<p>Antes</p><div class="pagebreak" data-pagebreak="true"><span class="pagebreak-label">Quebra A4</span><button class="pagebreak-del">Excluir</button></div><p>Depois</p>',
    });
    try {
      const html = editor.getHTML();
      expect(html).toContain('data-pagebreak="true"');
      expect(html).not.toContain('Excluir');
      expect(preparePrintContent(html)).toContain('data-pagebreak="true"');
      editor.commands.setContent('<div class="pagebreak" data-pagebreak="true"><p>Conteúdo do documento</p></div>');
      expect(editor.getHTML()).toContain('Conteúdo do documento');
    } finally { editor.destroy(); }
  });
});
