// Ayarlar › Hakkında: sürüm, güncelleme, yöntem, sorumluluk, lisans ve üçüncü taraf bileşenler.

import type { Guncelleme } from '../durum/useGuncelleme';
import { useProje } from '../durum/ProjeSaglayici';
import { TEMALAR } from '../durum/temalar';
import { AyarSatiri } from '../ortak/AyarSatiri';
import { ParatonerIsareti } from '../ortak/Logo';
import { DEPO_ADRESI as DEPO, TELIF } from '../ortak/yasal';
import { disBaglantiAc, tauriMi } from '../platform/tauri';
import { useMetinler } from '../ortak/useMetinler';

const SURUMLER = `${DEPO}/releases`;

const bilesenler = (t: { simgeler: string; rust: string; yazitipleri: string }): [string, string][] => [
  ['Tauri', 'MIT / Apache-2.0'],
  ['React, Radix UI', 'MIT'],
  ['Leaflet', 'BSD-2-Clause'],
  ['Turf', 'MIT'],
  ['proj4js', 'MIT'],
  ['docx', 'MIT'],
  ['pdfmake', 'MIT'],
  ['html2canvas', 'MIT'],
  ['JSZip', 'MIT'],
  [t.simgeler, 'ISC'],
  [t.rust, 'MIT / Apache-2.0'],
  [t.yazitipleri, 'SIL OFL 1.1'],
];

/** İpucunda tam adresi gösteren dış bağlantı. */
function Baglanti({ url, children, dugme }: { url: string; children: string; dugme?: boolean }) {
  return (
    <button type="button" className={dugme ? '' : 'baglanti-buton'} title={url} onClick={() => disBaglantiAc(url)}>
      {children}
    </button>
  );
}

function GuncellemeBolumu({ g }: { g: Guncelleme }) {
  const { ayarlar, ayarGuncelle } = useProje();
  const m = useMetinler();
  const t = m.guncelleme;
  const { asama } = g;
  const mb = (bayt: number) => m.bicim.sayi(bayt / 1e6, 1);
  const yeni = 'yeni' in asama ? asama.yeni : undefined;
  const surumSayfasi = yeni && <Baglanti dugme url={`${SURUMLER}/tag/v${yeni.surum}`}>{t.sayfasi}</Baglanti>;
  const bak = (
    <button type="button" onClick={g.sor} disabled={asama.tur === 'soruluyor'}>
      {t.bak}
    </button>
  );

  return (
    <section className="ayar-grubu">
      <h4>{t.baslik}</h4>
      {!tauriMi() ? (
        <p className="ayar-notu">{t.tarayici}</p>
      ) : (
        <>
          <div className="guncelleme-paneli" aria-live="polite">
            {asama.tur === 'sorulmadi' && (
              <>
                <p>{t.sorulmadi}</p>
                <div className="satir-icinde">{bak}</div>
              </>
            )}
            {asama.tur === 'soruluyor' && (
              <>
                <p>{t.soruluyor}</p>
                <div className="satir-icinde">{bak}</div>
              </>
            )}
            {asama.tur === 'guncel' && (
              <>
                <p>{t.guncel(new Date(asama.zaman).toLocaleTimeString(m.bicim.yerel, { hour: '2-digit', minute: '2-digit' }))}</p>
                <div className="satir-icinde">{bak}</div>
              </>
            )}
            {asama.tur === 'var' && (
              <>
                <p>
                  <b>{t.var(asama.yeni.surum, asama.yeni.tarih ? new Date(asama.yeni.tarih).toLocaleDateString(m.bicim.yerel, { timeZone: 'UTC' }) : '–')}</b>
                </p>
                {asama.yeni.yenilikler && <div className="guncelleme-yenilikler">{asama.yeni.yenilikler}</div>}
                {asama.yeni.boyut === null && <p>{t.paketYok}</p>}
                <div className="satir-icinde">
                  {asama.yeni.boyut !== null && (
                    <button type="button" className="buton-birincil" onClick={g.indir}>
                      {t.indir}
                    </button>
                  )}
                  {surumSayfasi}
                </div>
              </>
            )}
            {asama.tur === 'iniyor' && (
              <>
                <p className="mono">{t.iniyor(mb(asama.inen), mb(asama.yeni.boyut ?? 0))}</p>
                <progress value={asama.inen} max={asama.yeni.boyut ?? 1} aria-label={t.baslik} />
                <div className="satir-icinde">
                  <button type="button" onClick={g.iptal}>
                    {t.iptal}
                  </button>
                </div>
              </>
            )}
            {asama.tur === 'hazir' && (
              <>
                <p>{t.hazir(asama.yeni.surum)}</p>
                <div className="satir-icinde">
                  <button type="button" className="buton-birincil" onClick={g.kapatVeKur}>
                    {t.kapatVeGuncelle}
                  </button>
                  {surumSayfasi}
                </div>
              </>
            )}
            {asama.tur === 'hata' && (
              <>
                <p className="hata-metni">{asama.mesaj}</p>
                <div className="satir-icinde">
                  <button type="button" onClick={asama.yeni ? g.indir : g.sor}>
                    {t.yenidenDene}
                  </button>
                  <Baglanti dugme url={SURUMLER}>
                    {t.butunSurumler}
                  </Baglanti>
                </div>
              </>
            )}
          </div>
          <AyarSatiri id="guncelleme-sor" ad={t.anahtar} aciklama={t.anahtarNotu} deger={ayarlar.guncellemeSor} degisti={(v) => ayarGuncelle({ guncellemeSor: v })} />
        </>
      )}
    </section>
  );
}

interface Props {
  guncelleme: Guncelleme;
  haritaKilavuzuAc: () => void;
  dxfKilavuzuAc: () => void;
  kisayollarAc: () => void;
}

export function HakkindaBolumu({ guncelleme, haritaKilavuzuAc, dxfKilavuzuAc, kisayollarAc }: Props) {
  const m = useMetinler();
  const t = m.hakkinda;
  return (
    <>
      <div className="hakkinda-kimlik">
        <span className="hakkinda-karo">
          <ParatonerIsareti boyut={34} />
        </span>
        <div>
          <h2>{m.genel.uygulamaAdi}</h2>
          <p className="mono">{t.surum(__UYGULAMA_SURUMU__)} · GPL-3.0-or-later</p>
        </div>
      </div>

      <GuncellemeBolumu g={guncelleme} />

      <section className="ayar-grubu">
        <p className="kart-metni">{t.tanim}</p>
        <div className="uyari-blok">
          {m.yasal.sorumlulukOzeti} {t.girdiler}
        </div>
        <p className="kart-metni">{t.yapan}</p>
        <div className="satir-icinde sarilan">
          <Baglanti dugme url="https://github.com/bugragungoz">github.com/bugragungoz</Baglanti>
          <Baglanti dugme url={DEPO}>{t.kaynak}</Baglanti>
        </div>
      </section>

      <section className="ayar-grubu">
        <h4>{t.kilavuzlar}</h4>
        <div className="satir-icinde sarilan">
          <button type="button" onClick={haritaKilavuzuAc}>
            {m.ayarlar.sekmeHarita}
          </button>
          <button type="button" onClick={dxfKilavuzuAc}>
            {m.ust.dxfKilavuzu}
          </button>
          <button type="button" onClick={kisayollarAc}>
            {t.tuslar} (F1)
          </button>
        </div>
      </section>

      <section className="ayar-grubu">
        <h4>{t.telif}</h4>
        <p className="kart-metni">
          {TELIF}. {m.yasal.lisansAciklamasi}
        </p>
        <ul className="yasal-liste">
          {m.yasal.lisansIzinleri.map((izin) => (
            <li key={izin}>{izin}</li>
          ))}
        </ul>
        <p className="kart-metni">
          <Baglanti url="https://www.gnu.org/licenses/gpl-3.0.html">{t.gpl}</Baglanti>
        </p>
        <details className="yasal-ayrinti">
          <summary>{t.kosullar}</summary>
          <dl className="kosul-listesi">
            {m.yasal.kosullar.map((k) => (
              <div key={k.baslik}>
                <dt>{k.baslik}</dt>
                <dd>{k.metin}</dd>
              </div>
            ))}
          </dl>
        </details>
        <details className="yasal-ayrinti">
          <summary>{t.bilesenler}</summary>
          <table className="hakkinda-tablo">
            <tbody>
              {bilesenler(t).map(([ad, lisans]) => (
                <tr key={ad}>
                  <td>{ad}</td>
                  <td>{lisans}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="ayar-notu">{t.haritaNotu}</p>
        </details>
        <details className="yasal-ayrinti">
          <summary>{t.temalar}</summary>
          <ul className="yasal-liste">
            {TEMALAR.filter((x) => x.kaynak).map((x) => (
              <li key={x.id}>
                {x.ad}: {x.kaynak}
              </li>
            ))}
          </ul>
          <p className="ayar-notu">{t.temalarNotu}</p>
        </details>
      </section>

      <p className="ayar-notu">
        {t.markalar} {t.gelistirme}
      </p>
    </>
  );
}
