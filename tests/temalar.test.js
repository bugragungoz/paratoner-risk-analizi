// Renk temaları: her tema aynı adları taşır, Ayarlar'daki küçük resimler gerçek renkleri gösterir.
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { TEMALAR } from '../src/arayuz/durum/temalar';
import { temaOku } from '../src/arayuz/durum/ayarlar';

const css = readFileSync(new URL('../src/arayuz/stil/temalar.css', import.meta.url), 'utf8');
const bloklar = new Map(
  [...css.matchAll(/^\[data-theme="([^"]+)"\] \{([^}]*)\}/gm)].map(([, id, govde]) => [id, new Map([...govde.matchAll(/--([\w-]+): ([^;]+);/g)].map(([, ad, deger]) => [ad, deger]))]),
);

/** #rrggbb → bağıl parlaklık (WCAG). */
const parlaklik = (r) => {
  const [a, b, c] = [1, 3, 5].map((i) => parseInt(r.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * a + 0.7152 * b + 0.0722 * c;
};
const karsitlik = (x, y) => {
  const [a, b] = [parlaklik(x), parlaklik(y)].sort((m, n) => n - m);
  return (a + 0.05) / (b + 0.05);
};

describe('Temalar', () => {
  test('stil dosyası ile liste aynı temaları ve renkleri taşır', () => {
    expect([...bloklar.keys()]).toEqual(TEMALAR.map((t) => t.id));
    for (const t of TEMALAR) {
      const b = bloklar.get(t.id);
      expect(['bg', 'surface', 'line', 'border-control', 'ink', 'muted', 'accent', 'accent-ink'].map((ad) => b.get(ad)), t.id).toEqual([...t.renk]);
    }
  });

  test('her temada aynı renk adları var', () => {
    const renkler = (id) => [...bloklar.get(id).keys()].filter((ad) => !/^(radius|font)/.test(ad)).sort();
    for (const t of TEMALAR) expect(renkler(t.id), t.id).toEqual(renkler('bugra'));
  });

  test('yazılar zeminde okunur (4,5:1)', () => {
    for (const t of TEMALAR) {
      const b = bloklar.get(t.id);
      for (const zemin of ['bg', 'surface']) for (const yazi of ['ink', 'muted', 'accent-ink']) expect(karsitlik(b.get(yazi), b.get(zemin)), `${t.id}: ${yazi}/${zemin}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('eski ve bozuk tema ayarı', () => {
    expect(temaOku('dark')).toBe('bugra');
    expect(temaOku('light')).toBe('bugra-light');
    expect(temaOku('sistem')).toBe('sistem');
    expect(temaOku('nord')).toBe('nord');
    for (const x of [undefined, null, 'yok', 3]) expect(temaOku(x)).toBe('bugra');
  });
});
