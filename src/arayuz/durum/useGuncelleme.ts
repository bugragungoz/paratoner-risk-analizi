// Program içinden güncelleme: sor, indir, kapat ve kur. İşin kendisi Rust tarafındadır
// (src-tauri/src/guncelleme.rs); burada yalnızca hangi aşamada olunduğu tutulur.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useEtkilesim } from '../ortak/Etkilesim';
import { useMetinler } from '../ortak/useMetinler';
import { guncelleme, pencere, tauriMi, type YeniSurum } from '../platform/tauri';

export type GuncellemeAsamasi =
  | { tur: 'sorulmadi' }
  | { tur: 'soruluyor' }
  | { tur: 'guncel'; zaman: number }
  | { tur: 'var'; yeni: YeniSurum }
  | { tur: 'iniyor'; yeni: YeniSurum; inen: number }
  | { tur: 'hazir'; yeni: YeniSurum }
  /** `yeni` varsa indirme ya da kurma, yoksa soru başarısız oldu. */
  | { tur: 'hata'; mesaj: string; yeni?: YeniSurum };

export interface Guncelleme {
  asama: GuncellemeAsamasi;
  sor: () => void;
  indir: () => void;
  iptal: () => void;
  kapatVeKur: () => void;
}

const mesaj = (e: unknown) => (e instanceof Error ? e.message : String(e));

interface Secenekler {
  /** Açılışta kendiliğinden sorulsun mu (ayar açık ve koşullar kabul edilmiş). */
  acilistaSor: boolean;
  /** Kaydedilmemiş değişiklik varsa sorar; kapanılabilecekse true. */
  degisiklikleriKoru: () => Promise<boolean>;
  /** Kapanış sorusu yanıtlandı: pencere bir daha sormadan kapanabilir. */
  kapanisaIzinVer: () => void;
}

export function useGuncelleme({ acilistaSor, degisiklikleriKoru, kapanisaIzinVer }: Secenekler): Guncelleme {
  const [asama, setAsama] = useState<GuncellemeAsamasi>({ tur: 'sorulmadi' });
  const { bildir } = useEtkilesim();
  const t = useMetinler().guncelleme;

  const sorVe = useCallback(async (sessiz: boolean) => {
    setAsama({ tur: 'soruluyor' });
    try {
      const yeni = await guncelleme.sor();
      setAsama(yeni ? { tur: 'var', yeni } : { tur: 'guncel', zaman: Date.now() });
    } catch (e) {
      // Açılıştaki soru sessizdir: bağlantı yoksa kullanıcı rahatsız edilmez.
      setAsama(sessiz ? { tur: 'sorulmadi' } : { tur: 'hata', mesaj: mesaj(e) });
    }
  }, []);
  const sor = useCallback(() => void sorVe(false), [sorVe]);

  const ilkSoru = useRef(false);
  useEffect(() => {
    if (!tauriMi() || !acilistaSor || ilkSoru.current) return;
    ilkSoru.current = true;
    void sorVe(true);
  }, [acilistaSor, sorVe]);

  // Bir önceki güncellemenin sonucu, yeni açılan programda bir kez söylenir.
  const sonucSoruldu = useRef(false);
  useEffect(() => {
    if (!tauriMi() || sonucSoruldu.current) return;
    sonucSoruldu.current = true;
    guncelleme.sonuc().then(
      (s) => {
        const surum = __UYGULAMA_SURUMU__;
        if (s === 'tamam') bildir(t.tamamlandi(surum), 'basari');
        else if (s === 'iptal') bildir(t.iptalEdildi(surum));
        else if (s) bildir(t.kurulamadi(surum, s.replace('hata-', '')), 'hata');
      },
      (e) => console.error('Güncelleme sonucu okunamadı:', e),
    );
  }, [bildir, t]);

  const yeni = 'yeni' in asama ? asama.yeni : undefined;

  const indir = useCallback(async () => {
    if (!yeni) return;
    setAsama({ tur: 'iniyor', yeni, inen: 0 });
    try {
      const tamam = await guncelleme.indir((inen) => setAsama((a) => (a.tur === 'iniyor' ? { ...a, inen } : a)));
      setAsama(tamam ? { tur: 'hazir', yeni } : { tur: 'var', yeni });
    } catch (e) {
      setAsama({ tur: 'hata', mesaj: mesaj(e), yeni });
    }
  }, [yeni]);

  const kapatVeKur = useCallback(async () => {
    if (!yeni || !(await degisiklikleriKoru())) return;
    try {
      await guncelleme.kur();
    } catch (e) {
      setAsama({ tur: 'hata', mesaj: mesaj(e), yeni });
      return;
    }
    kapanisaIzinVer();
    await pencere.kapat();
  }, [yeni, degisiklikleriKoru, kapanisaIzinVer]);

  return { asama, sor, indir: () => void indir(), iptal: () => void guncelleme.iptal(), kapatVeKur: () => void kapatVeKur() };
}
