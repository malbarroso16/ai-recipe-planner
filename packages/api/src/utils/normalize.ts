import type { Unit } from '@recipe/shared';

const SYNONYMS: Record<string, string> = {
  'scallion': 'green onion',
  'spring onion': 'green onion',
  'coriander': 'cilantro',
  'aubergine': 'eggplant',
  'courgette': 'zucchini',
};

export function normalizeName(raw: string): string {
  let n = raw.trim().toLowerCase();
  n = n.replace(/\bof\b/g, ' ');
  n = n.replace(/[^a-z\s]/g, ' ');
  n = n.replace(/\s+/g, ' ').trim();
  // Handle "oes" endings (tomatoes→tomato, potatoes→potato) before plain 's'
  if (n.endsWith('oes') && n.length > 4) n = n.slice(0, -2);
  else if (n.endsWith('s') && n.length > 3) n = n.slice(0, -1);
  return SYNONYMS[n] ?? n;
}

export function canonicalUnit(unit: Unit): Unit {
  return unit;
}
