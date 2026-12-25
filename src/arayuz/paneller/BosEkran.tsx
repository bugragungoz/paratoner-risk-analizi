// Boş projede haritanın üstünde duran kart: ne yapılacağını söyler ve başlatır. Haritanın ortasını
// değil altını tutar, çünkü ilk iş haritada tesisi bulmaktır.

import { useProje } from '../durum/ProjeSaglayici';
import { useMetinler } from '../ortak/useMetinler';

export function BosEkran({ basla, ac }: { basla: () => void; ac: () => void }) {
  const { ayarlar, ayarGuncelle } = useProje();
  const t = useMetinler().bosEkran;
  return (
    <div className="bos-ekran">
      <p>{t.metin}</p>
      <div className="satir-icinde">
        <button type="button" className="buton-birincil" onClick={basla}>
          {t.basla}
        </button>
        <button type="button" onClick={ac}>
          {t.ac}
        </button>
      </div>
      {!ayarlar.ipucuGoruldu && (
        <div className="bos-ekran-ipuclari">
          <ul>
            {t.ipuclari.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
          <button type="button" className="ikincil-buton" onClick={() => ayarGuncelle({ ipucuGoruldu: true })}>
            {t.anladim}
          </button>
        </div>
      )}
    </div>
  );
}
