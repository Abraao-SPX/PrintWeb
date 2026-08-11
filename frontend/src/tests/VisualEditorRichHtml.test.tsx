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
      expect(container.querySelectorAll('table.lines th')).toHaveLength(2);
      expect(container.querySelectorAll('table.lines td')).toHaveLength(2);
    });
  });
});
