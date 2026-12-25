// Ayarlar › Görünüm: tema, arayüz boyutu, pencere ve dil.

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DILLER } from '../../dil';
import { BOYUTLAR } from '../durum/ayarlar';
import { useProje } from '../durum/ProjeSaglayici';
import { TEMALAR, type Tema } from '../durum/temalar';
import type { PencereAyarlari } from '../durum/usePencereAyari';
import { AyarSatiri, Parcali } from '../ortak/AyarSatiri';
import { useMetinler } from '../ortak/useMetinler';

/** Temanın gerçek renkleriyle küçük bir program penceresi. */
function TemaResmi({ renk: [zemin, yuzey, cizgi, , yazi, soluk, vurgu] }: { renk: Tema['renk'] }) {
  return (
    <svg viewBox="0 0 120 68" aria-hidden="true">
      <rect width="120" height="68" fill={zemin} />
      <path d="M0 12.5h120" stroke={cizgi} />
      <circle cx="8" cy="6" r="2.5" fill={vurgu} />
      <path d="M14 6h22" stroke={yazi} strokeWidth="2" strokeLinecap="round" />
      <rect x="6.5" y="18.5" width="34" height="43" rx="3" fill={yuzey} stroke={cizgi} />
      <path d="M11 26h20" stroke={yazi} strokeWidth="2" strokeLinecap="round" />
      <path d="M11 33h25M11 39h18M11 45h22" stroke={soluk} strokeWidth="2" strokeLinecap="round" />
      <path d="M62 50V28l24-6v28z" fill="none" stroke={yazi} />
      <circle cx="74" cy="38" r="21" fill="none" stroke={vurgu} />
      <rect x="92" y="54" width="22" height="8" rx="4" fill={vurgu} />
    </svg>
  );
}

function TemaSecici() {
  const { ayarlar, ayarGuncelle } = useProje();
  const t = useMetinler().ayarlar;
  const kendi = TEMALAR.filter((x) => x.kendi);
  const diger = TEMALAR.filter((x) => !x.kendi);
  const [acik, setAcik] = useState(diger.some((x) => x.id === ayarlar.tema));
  const izgara = (liste: Tema[]) => (
    <div className="tema-izgarasi">
      {liste.map((x) => (
        <button key={x.id} type="button" className="tema-karti" aria-pressed={ayarlar.tema === x.id} onClick={() => ayarGuncelle({ tema: x.id })}>
          <TemaResmi renk={x.renk} />
          <span>{x.ad}</span>
        </button>
      ))}
    </div>
  );
  return (
    <>
      {izgara(kendi)}
      <button type="button" className="daha-fazla" aria-expanded={acik} onClick={() => setAcik(!acik)}>
        <ChevronDown size={14} /> {t.dahaFazlaTema(diger.length)}
      </button>
      {acik && izgara(diger)}
    </>
  );
}

export function GorunumAyarlari({ pencere: { ayar, degistir } }: { pencere: PencereAyarlari }) {
  const { ayarlar, ayarGuncelle } = useProje();
  const m = useMetinler();
  const t = m.ayarlar;
  return (
    <>
      <section className="ayar-grubu">
        <h4>{t.tema}</h4>
        <TemaSecici />
        <AyarSatiri
          id="sistem-tema"
          ad={t.sistemTema}
          aciklama={t.sistemTemaNotu}
          deger={ayarlar.tema === 'sistem'}
          degisti={(v) => ayarGuncelle({ tema: v ? 'sistem' : (document.documentElement.dataset.theme ?? 'bugra') })}
        />
      </section>
      <section className="ayar-grubu">
        <h4>{t.boyut}</h4>
        {ayar ? (
          <>
            <Parcali ad={t.boyut} deger={ayarlar.boyut} secenekler={BOYUTLAR.map((b) => [b, m.cizim.yuzde(String(b))] as const)} degisti={(boyut) => ayarGuncelle({ boyut })} />
            <p className="ayar-notu">{t.boyutNotu}</p>
          </>
        ) : (
          <p className="ayar-notu">{t.boyutTarayici}</p>
        )}
      </section>
      {ayar && (
        <section className="ayar-grubu">
          <h4>{t.pencere}</h4>
          <AyarSatiri id="kendi-cubugu" ad={t.kendiCubugu} aciklama={t.kendiCubuguNotu} deger={!ayar.sistemCubugu} degisti={(v) => degistir({ sistemCubugu: !v })} />
          <AyarSatiri id="doldur" ad={t.doldur} aciklama={t.doldurNotu} deger={ayar.doldur} degisti={(doldur) => degistir({ doldur })} />
        </section>
      )}
      <section className="ayar-grubu">
        <h4>{t.dil}</h4>
        <Parcali ad={t.dil} deger={ayarlar.dil} secenekler={DILLER.map((d) => [d, m.dil[d]] as const)} degisti={(dil) => ayarGuncelle({ dil })} />
        <p className="ayar-notu">{t.dilNotu}</p>
      </section>
    </>
  );
}
