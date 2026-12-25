// Komut aramanın eşleştirmesi (pencere: pencereler/KomutArama.tsx).

export interface Komut {
  ad: string;
  /** Aranınca da bulunan sözcükler. */
  es?: string;
  /** Tuşu ya da nerede durduğu. */
  yer: string;
  yap: () => void;
}

/** Aramada büyük/küçük harf ve Türkçe harf farkı aranmaz ("olcum" → "Ölçüm"). */
export const sade = (s: string): string =>
  s
    .replace(/[İIı]/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** Yazılan her sözcüğü içeren komutlar; adı öyle başlayanlar önce. */
export function komutBul(komutlar: readonly Komut[], sorgu: string): Komut[] {
  const q = sade(sorgu.trim());
  const parcalar = q.split(/\s+/);
  return komutlar
    .map((k) => ({ k, ad: sade(k.ad), metin: sade(`${k.ad} ${k.es ?? ''}`) }))
    .filter((x) => parcalar.every((p) => x.metin.includes(p)))
    .sort((a, b) => Number(b.ad.startsWith(q)) - Number(a.ad.startsWith(q)) || Number(b.ad.includes(q)) - Number(a.ad.includes(q)))
    .map((x) => x.k);
}
