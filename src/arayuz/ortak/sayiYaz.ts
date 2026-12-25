import type { Metinler } from '../../dil';

/** Sayıyı yuvarlamadan, arayüz dilinin ondalık ayracıyla yazar ("2,5" / "2.5"). */
export const sayiYaz = (deger: number, m: Metinler): string => (m.bicim.sayi(0.1, 1).includes(',') ? String(deger).replace('.', ',') : String(deger));
