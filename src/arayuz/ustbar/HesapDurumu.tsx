import { useProje } from '../durum/ProjeSaglayici';
import { BilgiKarti } from '../ortak/BilgiKarti';
import { useMetinler } from '../ortak/useMetinler';

/** Doğrulama özeti: eksik girdiler, uyarılar ya da her şey tamam. Dar pencerede yalnızca nokta kalır. */
export function HesapDurumu() {
  const { sonuc } = useProje();
  const t = useMetinler().hesapDurumu;
  const { hatalar, uyarilar } = sonuc.dogrulama;
  const [sinif, metin] = hatalar.length ? ['hata', t.hata(hatalar.length)] : uyarilar.length ? ['uyari', t.uyari(uyarilar.length)] : ['tamam', t.hazir];
  return (
    <BilgiKarti
      genislik={320}
      hizalama="sag"
      tetikleyici={
        <span className={`hesap-durumu ${sinif}`} tabIndex={0} aria-label={`${t.baslik}: ${metin}`}>
          <span className="hesap-durumu-nokta" />
          <span className="hesap-durumu-metin">{metin}</span>
        </span>
      }
    >
      <h4 className="kart-baslik">
        {t.baslik}: {metin}
      </h4>
      <div className="durum-listesi">
        {hatalar.map((h, i) => (
          <div key={`h${i}`} className="durum-ogesi hata">
            {h.mesaj}
          </div>
        ))}
        {uyarilar.map((u, i) => (
          <div key={`u${i}`} className="durum-ogesi uyari">
            {u.mesaj}
          </div>
        ))}
        {!hatalar.length && !uyarilar.length && <div className="durum-ogesi tamam">{t.tamam}</div>}
      </div>
    </BilgiKarti>
  );
}
