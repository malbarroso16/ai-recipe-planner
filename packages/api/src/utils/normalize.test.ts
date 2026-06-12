import { describe, it, expect } from 'vitest';
import { normalizeName } from './normalize.js';

describe('normalizeName', () => {
  it('treats "of" phrasing the same', () => {
    expect(normalizeName('cloves of garlic')).toBe(normalizeName('cloves garlic'));
  });

  it('ignores case and pluralization', () => {
    expect(normalizeName('Tomatoes')).toBe(normalizeName('tomato'));
  });

  it('maps synonyms', () => {
    expect(normalizeName('scallions')).toBe('green onion');
  });
});
