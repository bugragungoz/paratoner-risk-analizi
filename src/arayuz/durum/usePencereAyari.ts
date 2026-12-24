// Pencerenin açılış ayarları. Rust tarafında dosyada durur, çünkü pencere arayüzden önce açılır.

import { useCallback, useEffect, useState } from 'react';
import { useEtkilesim } from '../ortak/Etkilesim';
import { useMetinler } from '../ortak/useMetinler';
import { pencereAyariOku, pencereAyariYaz, tauriMi, type PencereAyari } from '../platform/tauri';

export interface PencereAyarlari {
  /** Tarayıcıda null. */
  ayar: PencereAyari | null;
  degistir: (d: Partial<PencereAyari>) => void;
}

export function usePencereAyari(): PencereAyarlari {
  const [ayar, setAyar] = useState<PencereAyari | null>(null);
  const { bildir } = useEtkilesim();
  const t = useMetinler().ayarlar;

  useEffect(() => {
    if (tauriMi()) pencereAyariOku().then(setAyar, (e) => console.error('Pencere ayarı okunamadı:', e));
  }, []);

  const degistir = useCallback(
    (d: Partial<PencereAyari>) => {
      if (!ayar) return;
      const yeni = { ...ayar, ...d };
      setAyar(yeni);
      pencereAyariYaz(yeni).catch((e) => bildir(t.ayarYazilamadi(String(e)), 'hata'));
    },
    [ayar, bildir, t],
  );
  return { ayar, degistir };
}
