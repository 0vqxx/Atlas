import { describe, it, expect } from 'vitest';
import { theme } from '../theme.js';
import { renderBanner } from '../banner.js';

describe('TUI Brand & Theme', () => {
  it('defines Atlas color palette and symbols', () => {
    expect(theme.colors.primary).toBe('#1A1A2E');
    expect(theme.colors.accent).toBe('#C4A35A');
    expect(theme.brand.name).toBe('Atlas');
  });

  it('renders ASCII banner with tagline', () => {
    const banner = renderBanner();
    expect(banner).toContain('ATLAS');
    expect(banner).toContain(theme.brand.tagline);
  });
});
