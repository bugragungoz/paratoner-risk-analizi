// Masaüstü (Tauri) ve tarayıcı arasındaki farklar tek yerde.

import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWebview } from '@tauri-apps/api/webview';
import { getCurrentWindow } from '@tauri-apps/api/window';
import type { Metinler } from '../../dil';
import { tr as TR } from '../../dil/tr';

export function tauriMi(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export interface KayitFiltresi {
  ad: string;
  uzantilar: string[];
}

/**
 * Dosya kaydeder. Masaüstünde kaydetme penceresi açar ve seçilen yolu döner (iptalde null).
 * Tarayıcıda indirme başlatır ve dosya adını döner.
 */
export async function dosyaKaydet(varsayilanAd: string, icerik: string | Uint8Array, filtre: KayitFiltresi): Promise<string | null> {
  if (tauriMi()) {
    const { save } = await import('@tauri-apps/plugin-dialog');
    const { writeFile, writeTextFile } = await import('@tauri-apps/plugin-fs');
    const yol = await save({ defaultPath: varsayilanAd, filters: [{ name: filtre.ad, extensions: filtre.uzantilar }] });
    if (!yol) return null;
    if (typeof icerik === 'string') await writeTextFile(yol, icerik);
    else await writeFile(yol, icerik);
    return yol;
  }
  indir(varsayilanAd, icerik);
  return varsayilanAd;
}

// ---------------------------------------------------------------- Proje dosyaları
// Masaüstünde diske yalnızca Rust komutlarıyla erişilir (uzantı, boyut ve yol orada denetlenir).

export interface SecilenDosya {
  /** Masaüstünde dosyanın tam yolu; tarayıcıda bilinmez (null). */
  yol: string | null;
  ad: string;
  icerik: string;
}

/** Yolun son parçası (Windows ve POSIX ayırıcıları). */
export function dosyaAdiAyikla(yol: string): string {
  return yol.split(/[\\/]/).pop() || yol;
}

/** Yolun klasör kısmı (sonda ayırıcıyla); klasör yoksa boş. */
export function klasorAyikla(yol: string): string {
  const i = Math.max(yol.lastIndexOf('\\'), yol.lastIndexOf('/'));
  return i >= 0 ? yol.slice(0, i + 1) : '';
}

export function tarayicidaDosyaSec(kabul: string): Promise<File | null> {
  return new Promise((coz) => {
    const girdi = document.createElement('input');
    girdi.type = 'file';
    girdi.accept = kabul;
    girdi.addEventListener('change', () => coz(girdi.files?.[0] ?? null), { once: true });
    girdi.addEventListener('cancel', () => coz(null), { once: true });
    girdi.click();
  });
}

/** Proje dosyası seçtirip okur; iptalde null. */
export async function projeDosyasiSec(boyutSiniri: number, m: Metinler = TR): Promise<SecilenDosya | null> {
  if (tauriMi()) {
    const { open } = await import('@tauri-apps/plugin-dialog');
    const yol = await open({
      multiple: false,
      directory: false,
      filters: [
        { name: m.dosyaIslem.filtreProje, extensions: ['ptproj', 'json'] },
        { name: m.dosyaIslem.filtreYeni, extensions: ['ptproj'] },
        { name: m.dosyaIslem.filtreEski, extensions: ['json'] },
      ],
    });
    if (typeof yol !== 'string') return null;
    return { yol, ad: dosyaAdiAyikla(yol), icerik: await projeDosyasiOku(yol) };
  }
  const dosya = await tarayicidaDosyaSec('.ptproj,.json,application/json');
  if (!dosya) return null;
  if (dosya.size > boyutSiniri) throw new Error(m.dosyaIslem.projeBuyuk);
  return { yol: null, ad: dosya.name, icerik: await dosya.text() };
}

/** İçe aktarılacak Google Earth dosyası (.kml / .kmz) için üst sınır (bayt). Rust'taki KML_SINIRI ile aynı. */
export const KML_DOSYA_SINIRI = 30 * 1024 * 1024;

/** KML ya da KMZ dosyası seçtirip ham baytlarını okur; iptalde null. */
export async function kmlDosyasiSec(filtreAdi: string, m: Metinler = TR): Promise<{ ad: string; bayt: Uint8Array } | null> {
  if (tauriMi()) {
    const { open } = await import('@tauri-apps/plugin-dialog');
    const yol = await open({ multiple: false, directory: false, filters: [{ name: filtreAdi, extensions: ['kml', 'kmz'] }] });
    if (typeof yol !== 'string') return null;
    const veri = await invoke<ArrayBuffer>('kml_dosyasi_oku', { yol });
    return { ad: dosyaAdiAyikla(yol), bayt: new Uint8Array(veri) };
  }
  const dosya = await tarayicidaDosyaSec('.kml,.kmz,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz');
  if (!dosya) return null;
  if (dosya.size > KML_DOSYA_SINIRI) throw new Error(m.dosyaIslem.kmlBuyuk);
  return { ad: dosya.name, bayt: new Uint8Array(await dosya.arrayBuffer()) };
}

/** Altlık DXF dosyası için üst sınır (bayt). Rust'taki DXF_SINIRI ile aynı. */
export const DXF_DOSYA_SINIRI = 100 * 1024 * 1024;

/** Altlık için DXF dosyası seçtirip okur; iptalde null. Masaüstünde yol da döner (proje onu saklar). */
export async function dxfDosyasiSec(filtreAdi: string, m: Metinler = TR): Promise<{ yol: string | null; ad: string; bayt: Uint8Array } | null> {
  if (tauriMi()) {
    const { open } = await import('@tauri-apps/plugin-dialog');
    const yol = await open({ multiple: false, directory: false, filters: [{ name: filtreAdi, extensions: ['dxf'] }] });
    if (typeof yol !== 'string') return null;
    return { yol, ad: dosyaAdiAyikla(yol), bayt: await dxfDosyasiOku(yol) };
  }
  const dosya = await tarayicidaDosyaSec('.dxf,image/vnd.dxf,application/dxf');
  if (!dosya) return null;
  if (dosya.size > DXF_DOSYA_SINIRI) throw new Error(m.dosyaIslem.dxfBuyuk);
  return { yol: null, ad: dosya.name, bayt: new Uint8Array(await dosya.arrayBuffer()) };
}

/** Projede yolu saklı altlık DXF dosyasını okur (masaüstü). */
export async function dxfDosyasiOku(yol: string): Promise<Uint8Array> {
  return new Uint8Array(await invoke<ArrayBuffer>('dxf_dosyasi_oku', { yol }));
}

export async function projeDosyasiOku(yol: string): Promise<string> {
  return invoke<string>('proje_dosyasi_oku', { yol });
}

let sonYazma: Promise<unknown> = Promise.resolve();

/** Yazmalar sırayla yapılır: art arda iki Kaydet aynı geçici dosyaya aynı anda yazmasın. */
export function projeDosyasiYaz(yol: string, icerik: string): Promise<void> {
  const bu = sonYazma.catch(() => {}).then(() => invoke<void>('proje_dosyasi_yaz', { yol, icerik }));
  sonYazma = bu;
  return bu;
}

/** Masaüstünde kaydetme penceresi açar; seçilen yolu döner (iptalde null). */
export async function kayitYeriSec(varsayilanYol: string, filtre: KayitFiltresi): Promise<string | null> {
  const { save } = await import('@tauri-apps/plugin-dialog');
  return save({ defaultPath: varsayilanYol, filters: [{ name: filtre.ad, extensions: filtre.uzantilar }] });
}

/** Tarayıcıda dosyayı indirir. */
export function indir(ad: string, icerik: string | Uint8Array): void {
  const blob = new Blob([icerik as BlobPart], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = ad;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------- Otomatik kayıt (masaüstü)

export type OtomatikKayitKonumu = 'masaustu' | 'belgeler';

export interface OtomatikKayitBilgisi {
  yol: string;
  dosyaAdi: string;
  degistirilmeMs: number;
  boyut: number;
  yedek: boolean;
}

export async function otomatikKayitYaz(
  konum: OtomatikKayitKonumu,
  projeId: string,
  projeAdi: string,
  icerik: string,
  zamanEtiketi: string | null,
): Promise<{ yol: string; yedekYolu: string | null }> {
  return invoke('otomatik_kayit_yaz', { konum, projeId, projeAdi, icerik, zamanEtiketi });
}

export async function otomatikKayitlariListele(konum: OtomatikKayitKonumu): Promise<{ klasor: string; kayitlar: OtomatikKayitBilgisi[] }> {
  return invoke('otomatik_kayitlari_listele', { konum });
}

/** Bağlantıyı sistemin tarayıcısında açar. */
/** Program bir proje dosyasıyla açıldıysa yolu (yalnızca bir kez döner). */
export async function baslangicDosyasi(): Promise<string | null> {
  if (!tauriMi()) return null;
  try {
    return (await invoke<string | null>('baslangic_dosyasi')) ?? null;
  } catch {
    return null;
  }
}

/** Program zaten açıkken bir proje dosyasına çift tıklanınca gelen yol. */
export async function dosyaAcmaIstegiDinle(fn: (yol: string) => void): Promise<() => void> {
  if (!tauriMi()) return () => {};
  return listen<string>('proje-dosyasi-ac', (e) => fn(e.payload));
}

export async function disBaglantiAc(url: string): Promise<void> {
  if (tauriMi()) {
    try {
      const { open } = await import('@tauri-apps/plugin-shell');
      await open(url);
      return;
    } catch (e) {
      console.error('Bağlantı açılamadı:', e);
    }
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

/** Dosya adında sorun çıkarabilecek karakterleri temizler (Türkçe harfler korunur). */
export function guvenliDosyaAdi(ad: string, yedek = 'proje'): string {
  const temiz = (ad || '').replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, ' ').trim();
  return temiz || yedek;
}

export const pencere = {
  async baslikAyarla(baslik: string) {
    document.title = baslik;
    if (tauriMi()) await getCurrentWindow().setTitle(baslik);
  },
  /**
   * Pencere kapatılmak istendiğinde `izinVer` sorulur; false dönerse kapanış iptal edilir.
   * (Başlık çubuğundaki ✕, Alt+F4 ve "Çıkış" aynı yoldan geçer.)
   */
  async kapanisiDinle(izinVer: () => Promise<boolean>): Promise<() => void> {
    if (!tauriMi()) return () => {};
    return getCurrentWindow().onCloseRequested(async (olay) => {
      if (!(await izinVer())) olay.preventDefault();
    });
  },
  async kucult() {
    if (tauriMi()) await getCurrentWindow().minimize();
  },
  async buyutGecis() {
    if (tauriMi()) await getCurrentWindow().toggleMaximize();
  },
  async kapat() {
    if (tauriMi()) await getCurrentWindow().close();
    else window.close();
  },
  async buyukMu(): Promise<boolean> {
    return tauriMi() ? getCurrentWindow().isMaximized() : false;
  },
  async boyutDegisince(fn: () => void): Promise<() => void> {
    if (!tauriMi()) return () => {};
    return getCurrentWindow().onResized(fn);
  },
  async odakDegisince(fn: (odakta: boolean) => void): Promise<() => void> {
    if (!tauriMi()) return () => {};
    return getCurrentWindow().onFocusChanged((o) => fn(o.payload));
  },
  async tamEkranMi(): Promise<boolean> {
    return tauriMi() ? getCurrentWindow().isFullscreen() : false;
  },
  /**
   * Tam ekrana geçer ya da çıkar. Kaplı pencere önce küçültülür, yoksa Windows ekranın kenarında
   * görev çubuğu kadar boşluk bırakır; çıkınca yeniden kaplanır.
   */
  async tamEkranGecis(): Promise<void> {
    if (!tauriMi()) {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen().catch(() => {});
      else await document.exitFullscreen().catch(() => {});
      return;
    }
    const w = getCurrentWindow();
    if (await w.isFullscreen()) {
      await w.setFullscreen(false);
      if (tamEkrandanOnceKapli) await w.maximize();
    } else {
      tamEkrandanOnceKapli = await w.isMaximized();
      if (tamEkrandanOnceKapli) await w.unmaximize();
      await w.setFullscreen(true);
    }
  },
  /** Arayüz boyutu (yüzde). Tarayıcıda tarayıcının kendi yakınlaştırması kullanılır. */
  async boyutAyarla(yuzde: number): Promise<void> {
    if (tauriMi()) await getCurrentWebview().setZoom(yuzde / 100);
  },
  /** Sistemin çizdiği parçaların (sistem başlık çubuğu) açık/koyu hali; null: Windows'un ayarı. */
  async temaAyarla(tema: 'light' | 'dark' | null): Promise<void> {
    if (tauriMi()) await getCurrentWindow().setTheme(tema);
  },
};

let tamEkrandanOnceKapli = false;

/** Pencere açılırken Rust tarafında okunan ayarlar (src-tauri/src/pencere.rs). */
export interface PencereAyari {
  /** Açılışta ekranı kapla. */
  doldur: boolean;
  /** Programın kendi başlık çubuğu yerine Windows'un çubuğu. */
  sistemCubugu: boolean;
}

export const pencereAyariOku = (): Promise<PencereAyari> => invoke('pencere_ayari_oku');
export const pencereAyariYaz = (a: PencereAyari): Promise<void> => invoke('pencere_ayari_yaz', { ...a });

// ---------------------------------------------------------------- Güncelleme (src-tauri/src/guncelleme.rs)

export interface YeniSurum {
  surum: string;
  /** yyyy-aa-gg */
  tarih: string;
  yenilikler: string;
  /** Kurulum paketinin boyutu (bayt); paket yoksa null. */
  boyut: number | null;
}

export const guncelleme = {
  sor: (): Promise<YeniSurum | null> => invoke('guncelleme_sor'),
  /** Tamamlanınca true, iptal edilirse false. */
  async indir(ilerleme: (bayt: number) => void): Promise<boolean> {
    const birak = await listen<number>('guncelleme-ilerleme', (o) => ilerleme(o.payload));
    try {
      return await invoke<boolean>('guncelleme_indir');
    } finally {
      birak();
    }
  },
  iptal: (): Promise<void> => invoke('guncelleme_iptal'),
  /** Program kapanınca kurulumu bitirecek kopyayı başlatır. */
  kur: (): Promise<void> => invoke('guncelleme_kur'),
  /** Bir önceki güncellemenin sonucu ("tamam", "iptal", "hata-<kod>"); yoksa null. */
  sonuc: (): Promise<string | null> => invoke('guncelleme_sonucu'),
};

/** Arayüz dilini Rust tarafına bildirir: dosya ve harita servisi mesajları ile Google/Nominatim istekleri bu dilde olur. */
export function dilAyarla(dil: string): void {
  if (tauriMi()) invoke('dil_ayarla', { dil }).catch(() => {});
}
