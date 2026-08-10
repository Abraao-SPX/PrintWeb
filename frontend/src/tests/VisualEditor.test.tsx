import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { VisualEditor } from '../components/editor/VisualEditor';

describe('VisualEditor Component', () => {
  it('renders without crashing', () => {
    // Basic test to ensure it mounts
    const { container } = render(<VisualEditor content="<p>Test</p>" onChange={() => {}} />);
    expect(container).toBeTruthy();
  });
});
