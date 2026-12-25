// Ayarlar penceresinin iki denetimi: açıklamalı anahtar satırı ve az seçenekli parçalı seçici.

import { Anahtar } from './Anahtar';

interface SatirProps {
  id: string;
  ad: string;
  aciklama?: string;
  deger: boolean;
  degisti: (v: boolean) => void;
  kapali?: boolean;
}

export function AyarSatiri({ id, ad, aciklama, deger, degisti, kapali }: SatirProps) {
  return (
    <label className="ayar-satiri" htmlFor={id}>
      <Anahtar id={id} checked={deger} onCheckedChange={degisti} disabled={kapali ?? false} />
      <span>
        <span className="ayar-adi">{ad}</span>
        {aciklama && <span className="ayar-aciklamasi">{aciklama}</span>}
      </span>
    </label>
  );
}

interface ParcaliProps<T extends string | number> {
  ad: string;
  deger: T;
  secenekler: readonly (readonly [T, string])[];
  degisti: (d: T) => void;
}

export function Parcali<T extends string | number>({ ad, deger, secenekler, degisti }: ParcaliProps<T>) {
  return (
    <div className="parcali" role="group" aria-label={ad}>
      {secenekler.map(([d, etiket]) => (
        <button key={d} type="button" aria-pressed={d === deger} onClick={() => degisti(d)}>
          {etiket}
        </button>
      ))}
    </div>
  );
}
