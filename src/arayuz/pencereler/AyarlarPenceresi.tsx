// Ayarlar: solda bölümler, sağda seçili bölüm. Her değişiklik hemen uygulanır ve saklanır; Kaydet yoktur.

import { useCallback, useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { FileText, FolderClock, Info, Layers, ListChecks, Map as HaritaIkonu, Palette, RefreshCw, type LucideIcon } from 'lucide-react';
import { cihazAyarla, deltaTAyarla, deltaTModuAyarla, hEsikleriAyarla, nkAyarla, tesisAdresiAyarla } from '../durum/eylemler';
import { useProje } from '../durum/ProjeSaglayici';
import { DeltaTSecici, MGM_BAGLANTISI } from '../paneller/ProjeParametreleriPaneli';
import type { Guncelleme } from '../durum/useGuncelleme';
import type { PencereAyarlari } from '../durum/usePencereAyari';
import { AyarSatiri, Parcali } from '../ortak/AyarSatiri';
import { DegerListesi } from '../ortak/DegerListesi';
import { MuhendisAlanlari } from '../ortak/MuhendisAlanlari';
import { CProfilleriAyarlari } from './CProfilleriAyarlari';
import { GorunumAyarlari } from './GorunumAyarlari';
import { HakkindaBolumu } from './HakkindaBolumu';
import { HaritaServisleriAyarlari } from './HaritaServisleriAyarlari';
import { bildirimiKoru } from '../ortak/bildirimiKoru';
import { SayiGirdisi } from '../ortak/SayiGirdisi';
import { disBaglantiAc, otomatikKayitlariListele, tauriMi, type OtomatikKayitBilgisi } from '../platform/tauri';
import { useMetinler } from '../ortak/useMetinler';
import type { Metinler } from '../../dil';

export type AyarSekmesi = 'gorunum' | 'proje' | 'profiller' | 'rapor' | 'harita' | 'kayitlar' | 'hakkinda';

const tarih = (ms: number, yerel: string) => new Date(ms).toLocaleString(yerel, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const boyut = (b: number, m: Metinler) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${m.bicim.sayi(b / 1024 / 1024)} MB`);

/** Otomatik kayıt klasörü ve içindeki kayıtlar/yedekler (masaüstü). */
function OtomatikKayitlar({ kurtarmaAc }: { kurtarmaAc: (yol: string) => void }) {
  const { ayarlar, sonOtomatikKayit } = useProje();
  const m = useMetinler();
  const t = m.ayarlar;
  const [liste, setListe] = useState<{ klasor: string; kayitlar: OtomatikKayitBilgisi[] } | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  const yenile = useCallback(() => {
    otomatikKayitlariListele(ayarlar.otomatikKayitKonumu)
      .then((l) => {
        setListe(l);
        setHata(null);
      })
      .catch((e) => setHata(e instanceof Error ? e.message : String(e)));
  }, [ayarlar.otomatikKayitKonumu]);

  useEffect(() => {
    yenile();
  }, [yenile, sonOtomatikKayit]);

  return (
    <section className="ayar-grubu">
      <h4 className="satir-icinde">
        <span>{t.kayitlar}</span>
        <button className="ikon-buton" onClick={yenile} title={t.yenile}>
          <RefreshCw size={13} />
        </button>
      </h4>
      {liste && <div className="yol-metni">{liste.klasor}</div>}
      {hata && <p className="ipucu-kucuk">{t.listeOkunamadi(hata)}</p>}
      {liste && liste.kayitlar.length === 0 && <p className="ipucu-kucuk">{t.kayitYok}</p>}
      {liste && liste.kayitlar.length > 0 && (
        <div className="kayit-listesi">
          {liste.kayitlar.map((k) => (
            <div key={k.yol} className="kayit-satiri">
              {k.yedek && <span className="kayit-etiketi">{t.yedek}</span>}
              <span className="kayit-satiri-ad" title={k.yol}>
                {k.dosyaAdi}
              </span>
              <span className="kayit-satiri-bilgi">
                {tarih(k.degistirilmeMs, m.bicim.yerel)} · {boyut(k.boyut, m)}
              </span>
              <button className="mini-buton" onClick={() => kurtarmaAc(k.yol)}>
                {m.genel.ac}
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="ayar-notu">{t.kayitNotu}</p>
    </section>
  );
}

/** Açık projenin hesap girdileri. */
function ProjeAyarlari() {
  const { proje, guncelle } = useProje();
  const m = useMetinler();
  const t = m.ayarlar;
  const paratonerBazli = proje.deltaT_modu === 'paratoner';
  const ozelDeltaTli = proje.paratonerler.filter((p) => p.deltaT != null).length;
  return (
    <div className="form-dikey">
      <label>
        {t.nk}
        <SayiGirdisi deger={proje.Nk} degisti={(n) => guncelle(nkAyarla(n), 'nk')} asgari={0} asgariHaric placeholder={m.genel.zorunlu} className={proje.Nk == null ? 'girdi-eksik' : ''} />
      </label>
      <button className="baglanti-buton" onClick={() => disBaglantiAc(MGM_BAGLANTISI)}>
        {t.mgm}
      </button>

      <hr className="bolum-ayirici" />
      <div className="alan-etiketi">{t.deltaTBaslik}</div>
      <div className="secim-kartlari">
        <button type="button" className={!paratonerBazli ? 'secim-karti secili' : 'secim-karti'} onClick={() => guncelle(deltaTModuAyarla('proje'))}>
          <b>{t.projeBazli}</b>
          <span>{t.projeBazliAciklama}</span>
        </button>
        <button type="button" className={paratonerBazli ? 'secim-karti secili' : 'secim-karti'} onClick={() => guncelle(deltaTModuAyarla('paratoner'))}>
          <b>{t.paratonerBazli}</b>
          <span>{t.paratonerBazliAciklama}</span>
        </button>
      </div>
      <label>
        {paratonerBazli ? t.varsayilanDeltaT : t.projeDeltaT}
        <DeltaTSecici deger={proje.deltaT_onay_gerekli ? null : proje.deltaT} degisti={(d) => guncelle(deltaTAyarla(d))} />
      </label>
      {!paratonerBazli && ozelDeltaTli > 0 && (
        <p className="ipucu-kucuk">{t.ozelDeltaT(ozelDeltaTli)}</p>
      )}
      <label>
        {t.cihaz}
        <input value={proje.cihaz ?? ''} onChange={(e) => guncelle(cihazAyarla(e.target.value), 'cihaz')} placeholder={t.cihazIpucu} />
      </label>

      <hr className="bolum-ayirici" />
      <div className="alan-etiketi">{t.cemberler}</div>
      <DegerListesi degerler={proje.h_esikleri_varsayilan} degisti={(d) => guncelle(hEsikleriAyarla(d))} />

      <label>
        {t.tesisAdresi}
        <input value={proje.tesis_adresi ?? ''} onChange={(e) => guncelle(tesisAdresiAyarla(e.target.value), 'tesis-adresi')} placeholder={t.bosKapak} />
      </label>
    </div>
  );
}

function RaporAyarlari() {
  const { ayarlar, ayarGuncelle } = useProje();
  const t = useMetinler().ayarlar;
  return (
    <div className="form-dikey">
      <label>
        {t.firma}
        <input value={ayarlar.firmaAdi} onChange={(e) => ayarGuncelle({ firmaAdi: e.target.value })} placeholder={t.bosKapak} />
      </label>
      <MuhendisAlanlari />
      <p className="ipucu-kucuk">{t.raporNotu}</p>
    </div>
  );
}

function KayitAyarlari({ kurtarmaAc }: { kurtarmaAc: (yol: string) => void }) {
  const { ayarlar, ayarGuncelle } = useProje();
  const t = useMetinler().ayarlar;
  if (!tauriMi()) return <p className="ayar-notu">{t.tarayiciNotu}</p>;
  return (
    <>
      <section className="ayar-grubu">
        <AyarSatiri id="otomatik-kayit" ad={t.otomatikKayit} deger={ayarlar.otomatikKayit} degisti={(v) => ayarGuncelle({ otomatikKayit: v })} />
        <div className="ayar-aciklamasi">{t.klasor}</div>
        <Parcali
          ad={t.klasor}
          deger={ayarlar.otomatikKayitKonumu}
          secenekler={[
            ['masaustu', t.masaustunde],
            ['belgeler', t.belgelerde],
          ]}
          degisti={(otomatikKayitKonumu) => ayarGuncelle({ otomatikKayitKonumu })}
        />
      </section>
      <OtomatikKayitlar kurtarmaAc={kurtarmaAc} />
    </>
  );
}

const SEKMELER: readonly (readonly [AyarSekmesi, LucideIcon])[] = [
  ['gorunum', Palette],
  ['proje', ListChecks],
  ['profiller', Layers],
  ['rapor', FileText],
  ['harita', HaritaIkonu],
  ['kayitlar', FolderClock],
  ['hakkinda', Info],
];

interface Props {
  kapat: () => void;
  sekme: AyarSekmesi;
  sekmeSec: (s: AyarSekmesi) => void;
  pencere: PencereAyarlari;
  guncelleme: Guncelleme;
  kurtarmaAc: (yol: string) => void;
  dxfKilavuzuAc: () => void;
  kisayollarAc: () => void;
}

export function AyarlarPenceresi({ kapat, sekme, sekmeSec, pencere, guncelleme, kurtarmaAc, dxfKilavuzuAc, kisayollarAc }: Props) {
  const m = useMetinler();
  const t = m.ayarlar;
  const adlar: Record<AyarSekmesi, string> = {
    gorunum: t.sekmeGorunum,
    proje: t.sekmeProje,
    profiller: t.sekmeProfiller,
    rapor: t.sekmeRapor,
    harita: t.sekmeHarita,
    kayitlar: t.sekmeKayitlar,
    hakkinda: t.sekmeHakkinda,
  };

  return (
    <Dialog.Root open onOpenChange={(a) => !a && kapat()}>
      <Dialog.Portal>
        <Dialog.Overlay className="pencere-arkaplan" />
        <Dialog.Content className="pencere ayarlar" aria-describedby={undefined} onPointerDownOutside={bildirimiKoru}>
          <nav className="ayarlar-bolumler" aria-label={t.baslik}>
            <Dialog.Title className="ayarlar-baslik">{t.baslik}</Dialog.Title>
            {SEKMELER.map(([s, Ikon]) => (
              <button key={s} type="button" className="ayarlar-bolum" aria-current={s === sekme} onClick={() => sekmeSec(s)}>
                <Ikon size={17} /> <span>{adlar[s]}</span>
              </button>
            ))}
            <div className="ayarlar-surum">
              {m.genel.uygulamaAdi}
              <span className="mono">{__UYGULAMA_SURUMU__}</span>
            </div>
          </nav>
          <div className="ayarlar-sag">
            {/* key: her bölüm en üstten açılır. */}
            <div className="ayarlar-govde" key={sekme}>
              {sekme !== 'hakkinda' && (
                <header>
                  <h3>{adlar[sekme]}</h3>
                  <p>{t.aciklamalar[sekme]}</p>
                </header>
              )}
              {sekme === 'gorunum' && <GorunumAyarlari pencere={pencere} />}
              {sekme === 'proje' && <ProjeAyarlari />}
              {sekme === 'profiller' && <CProfilleriAyarlari />}
              {sekme === 'rapor' && <RaporAyarlari />}
              {sekme === 'harita' && <HaritaServisleriAyarlari />}
              {sekme === 'kayitlar' && <KayitAyarlari kurtarmaAc={kurtarmaAc} />}
              {sekme === 'hakkinda' && (
                <HakkindaBolumu guncelleme={guncelleme} haritaKilavuzuAc={() => sekmeSec('harita')} dxfKilavuzuAc={dxfKilavuzuAc} kisayollarAc={kisayollarAc} />
              )}
            </div>
            <footer className="ayarlar-alt">
              <span>{t.kendiKaydeder}</span>
              <Dialog.Close asChild>
                <button type="button" className={guncelleme.asama.tur === 'var' || guncelleme.asama.tur === 'hazir' ? '' : 'buton-birincil'}>
                  {t.bitti}
                </button>
              </Dialog.Close>
            </footer>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
