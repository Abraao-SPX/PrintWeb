import { afterEach, expect, it, vi } from 'vitest';
import { renderHook, cleanup } from '@testing-library/react';
import { useAppLogic } from '../hooks/useAppLogic';

vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ isAuthenticated: false, token: null, userProfile: null }) }));
afterEach(() => { cleanup(); localStorage.clear(); });

it('uses the embedding origin in srcdoc messages and serializes only document content', () => {
  const { result } = renderHook(() => useAppLogic());
  const doc = new DOMParser().parseFromString(result.current.getBaseIframeHtml(), 'text/html');
  const script = doc.querySelector('script')!.textContent!;
  expect(() => new Function(script)).not.toThrow();
  expect(script).toContain(`const parentOrigin = ${JSON.stringify(window.location.origin)}`);
  expect(script).not.toContain('}, window.location.origin)');
  expect(script).toContain('html: content.innerHTML');
  expect(script).not.toContain('Quebrar Página Aqui');
});
