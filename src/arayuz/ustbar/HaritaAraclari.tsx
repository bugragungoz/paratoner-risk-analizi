// Haritanın sol üst köşesindeki araçlar: konum arama ve katman seçimi.

import { useProje } from '../durum/ProjeSaglayici';
import { KATMAN_ADLARI, etkinKatman, katmanKullanilabilir, type KatmanAdi } from '../harita/katmanlar';
import { useMetinler } from '../ortak/useMetinler';
import { AramaKutusu } from './AramaKutusu';

interface Props {
  git: (lat: number, lng: number) => void;
  /** Haritanın merkezi (aramada yakındaki sonuçlar öne çıksın). */
  merkez: () => { lat: number; lng: number } | null;
}

export function HaritaAraclari({ git, merkez }: Props) {
  const { ayarlar, ayarGuncelle, haritaAnahtarlari } = useProje();
  const m = useMetinler();
  return (
    <div className="harita-araclari">
      <AramaKutusu git={git} merkez={merkez} />
      <select
        value={etkinKatman(ayarlar.katman, haritaAnahtarlari)}
        onChange={(e) => ayarGuncelle({ katman: e.target.value as KatmanAdi })}
        aria-label={m.ust.katman}
        title={m.ust.katman}
      >
        {KATMAN_ADLARI.map((k) => {
          const acik = katmanKullanilabilir(k, haritaAnahtarlari);
          return (
            <option key={k} value={k} disabled={!acik}>
              {m.katman[k]}
              {acik ? '' : m.ust.anahtarGerekli}
            </option>
          );
        })}
      </select>
    </div>
  );
}
