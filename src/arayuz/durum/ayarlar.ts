// Uygulama düzeyindeki ayarlar (projeden bağımsız; bu bilgisayarda saklanır).

import { dilMi, metinler, type Dil } from '../../dil';
import type { KatmanAdi } from '../harita/katmanlar';
import type { OtomatikKayitKonumu } from '../platform/tauri';
import { ACIK_TEMA, KOYU_TEMA, temaMi } from './temalar';
import { ornekProfiller, profilleriOku, type CProfili } from './cProfilleri';

/** Raporu hazırlayan mühendis (bütün projeler için). */
export interface MuhendisBilgisi {
  ad: string;
  unvan: string;
  /** EMO sicil numarası. */
  sicilNo: string;
  /** İmza görseli (data:image/png|jpeg;base64,…); yoksa raporda boş imza alanı bırakılır. */
  imza: string | null;
}

/** İmza görseli için üst sınır (data URL uzunluğu). */
export const IMZA_SINIRI = 400_000;

/** Arayüz boyutları (yüzde). */
export const BOYUTLAR = [90, 100, 110, 125, 150] as const;

export interface UygulamaAyarlari {
  /** Temanın kimliği (temalar.ts) ya da 'sistem': Windows'un açık/koyu ayarını izler. */
  tema: string;
  /** Arayüzün boyutu, yüzde (masaüstünde). */
  boyut: number;
  /** Açılışta GitHub'a yeni sürüm var mı diye sorulur (masaüstünde). */
  guncellemeSor: boolean;
  /** İlk kullanım ipuçları görüldü. */
  ipucuGoruldu: boolean;
  katman: KatmanAdi;
  /** Masaüstü uygulamada projenin otomatik kaydı. */
  otomatikKayit: boolean;
  /** Otomatik kayıt klasörünün bulunduğu yer. */
  otomatikKayitKonumu: OtomatikKayitKonumu;
  /** Rapor kapağında kullanılacak firma/kurum adı. */
  firmaAdi: string;
  muhendis: MuhendisBilgisi;
  /** Haritada yapı kapsamasını (yeşil/kırmızı) göster. */
  kapsamaGoster: boolean;
  /** Yapı formunda seçilebilen, kullanıcının tanımladığı risk katsayısı profilleri. */
  cProfilleri: CProfili[];
  /** Kullanıcının onayladığı kullanım koşulları sürümü (yasal.ts KOSUL_SURUMU); onay yoksa null. */
  kosullarKabul: string | null;
  /** Arayüz dili. */
  dil: Dil;
}

const ANAHTAR = 'paratoner_ayarlar';

export const VARSAYILAN_AYARLAR: UygulamaAyarlari = {
  tema: KOYU_TEMA,
  boyut: 100,
  guncellemeSor: true,
  ipucuGoruldu: false,
  katman: 'google_uydu',
  otomatikKayit: true,
  otomatikKayitKonumu: 'masaustu',
  firmaAdi: '',
  muhendis: { ad: '', unvan: '', sicilNo: '', imza: null },
  kapsamaGoster: true,
  cProfilleri: ornekProfiller(),
  kosullarKabul: null,
  dil: 'tr',
};

const metinMi = (x: unknown): x is string => typeof x === 'string';

/** Kayıtlı dil yoksa (ilk açılış) işletim sisteminin dili: Türkçe değilse İngilizce. */
export function sistemDili(): Dil {
  const dil = typeof navigator !== 'undefined' ? (navigator.language ?? '') : '';
  return !dil || dil.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

function muhendisOku(x: unknown): MuhendisBilgisi {
  const m = typeof x === 'object' && x !== null ? (x as Record<string, unknown>) : {};
  const imza = metinMi(m.imza) && /^data:image\/(png|jpeg);base64,/.test(m.imza) && m.imza.length <= IMZA_SINIRI ? m.imza : null;
  return { ad: metinMi(m.ad) ? m.ad : '', unvan: metinMi(m.unvan) ? m.unvan : '', sicilNo: metinMi(m.sicilNo) ? m.sicilNo : '', imza };
}

/** Kayıtlı tema; 1.11 ve öncesinin 'dark' ve 'light' değerleri iki Bugra temasıdır. */
export function temaOku(x: unknown): string {
  if (x === 'light') return ACIK_TEMA;
  return x === 'sistem' || temaMi(x) ? x : KOYU_TEMA;
}

export function ayarlariYukle(): UygulamaAyarlari {
  try {
    const kayit = JSON.parse(localStorage.getItem(ANAHTAR) ?? '{}') as Partial<UygulamaAyarlari>;
    const ayarlar: UygulamaAyarlari = { ...VARSAYILAN_AYARLAR, ...kayit };
    ayarlar.tema = temaOku(kayit.tema ?? localStorage.getItem('paratoner_tema'));
    if (!BOYUTLAR.some((b) => b === ayarlar.boyut)) ayarlar.boyut = 100;
    ayarlar.guncellemeSor = kayit.guncellemeSor !== false;
    ayarlar.ipucuGoruldu = kayit.ipucuGoruldu === true;
    if (ayarlar.otomatikKayitKonumu !== 'masaustu' && ayarlar.otomatikKayitKonumu !== 'belgeler') ayarlar.otomatikKayitKonumu = 'masaustu';
    ayarlar.muhendis = muhendisOku(kayit.muhendis);
    ayarlar.dil = dilMi(kayit.dil) ? kayit.dil : sistemDili();
    ayarlar.cProfilleri = profilleriOku(kayit.cProfilleri, metinler(ayarlar.dil));
    ayarlar.kosullarKabul = metinMi(kayit.kosullarKabul) ? kayit.kosullarKabul : null;
    return ayarlar;
  } catch {
    const dil = sistemDili();
    return { ...VARSAYILAN_AYARLAR, dil, cProfilleri: ornekProfiller(metinler(dil)) };
  }
}

/** Ayardaki temanın şu an uygulanacak hali. */
export function etkinTema(tema: UygulamaAyarlari['tema']): string {
  if (tema !== 'sistem') return tema;
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches ? ACIK_TEMA : KOYU_TEMA;
}

export function ayarlariKaydet(ayarlar: UygulamaAyarlari): void {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(ayarlar));
  } catch {
    // Depolama kapalı olabilir; ayarlar bu oturumda geçerli kalır.
  }
}
