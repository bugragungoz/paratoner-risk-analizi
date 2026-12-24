// Araç çubuğu ve pencerenin başlık çubuğu tek satırdır. Soldan sağa: kimlik (program menüsünü açar),
// ana eylemler, sürüklenen boşluk, hesap durumu, araçlar, pencere düğmeleri. Pencere düğmeleri yalnızca
// masaüstünde ve programın kendi başlık çubuğu açıkken görünür.

import { useEffect, useState } from 'react';
import { ChevronDown, FileText, Redo2, Save, Settings, Table2, Undo2 } from 'lucide-react';
import { useProje } from '../durum/ProjeSaglayici';
import { ParatonerIsareti } from '../ortak/Logo';
import { useMetinler } from '../ortak/useMetinler';
import { pencere, tauriMi } from '../platform/tauri';
import { HesapDurumu } from './HesapDurumu';
import { ProgramMenusu, type ProgramKomutlari } from './ProgramMenusu';

interface Props {
  komutlar: ProgramKomutlari;
  kaydet: () => void;
  hesapAc: () => void;
  raporAc: () => void;
  /** Windows'un başlık çubuğu kullanılıyor: pencere düğmeleri çizilmez. */
  sistemCubugu: boolean;
}

/** Pencerenin kaplı ve odakta olup olmadığı. */
function usePencereDurumu() {
  const [kapli, setKapli] = useState(false);
  const [odakta, setOdakta] = useState(true);
  useEffect(() => {
    if (!tauriMi()) return;
    let iptal = false;
    const birak: (() => void)[] = [];
    const ekle = (k: () => void) => (iptal ? k() : birak.push(k));
    const bak = () => void Promise.all([pencere.buyukMu(), pencere.tamEkranMi()]).then(([b, t]) => !iptal && setKapli(b || t), () => {});
    bak();
    void pencere.boyutDegisince(bak).then(ekle);
    void pencere.odakDegisince(setOdakta).then(ekle);
    return () => {
      iptal = true;
      for (const k of birak) k();
    };
  }, []);
  return { kapli, odakta };
}

function PencereDugmeleri({ kapli }: { kapli: boolean }) {
  const t = useMetinler().baslikCubugu;
  // Tam ekranda ortadaki düğme tam ekrandan çıkarır.
  const ortadaki = async () => ((await pencere.tamEkranMi()) ? pencere.tamEkranGecis() : pencere.buyutGecis());
  const dugme = (ad: string, yap: () => void, cizim: string, sinif = '') => (
    <button type="button" className={`pencere-dugmesi ${sinif}`} onClick={yap} title={ad} aria-label={ad} tabIndex={-1}>
      <svg viewBox="0 0 10 10" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1">
        <path d={cizim} />
      </svg>
    </button>
  );
  return (
    <div className="pencere-dugmeleri">
      {dugme(t.kucult, () => void pencere.kucult(), 'M0 5.5h10')}
      {dugme(kapli ? t.oncekiBoyut : t.buyut, () => void ortadaki(), kapli ? 'M.5 2.5h7v7h-7zM2.5 2.5v-2h7v7h-2' : 'M.5.5h9v9h-9z')}
      {dugme(t.kapat, () => void pencere.kapat(), 'M.5.5l9 9M9.5.5l-9 9', 'pencere-kapat')}
    </div>
  );
}

export function BaslikCubugu({ komutlar, kaydet, hesapAc, raporAc, sistemCubugu }: Props) {
  const { proje, kaydedilmemis, geriAl, yinele, geriAlinabilir, yinelenebilir, dosyaYolu, dosyaAdi } = useProje();
  const m = useMetinler();
  const t = m.ust;
  const { kapli, odakta } = usePencereDurumu();
  const kendiCubugu = tauriMi() && !sistemCubugu;
  const konum = dosyaYolu ?? (dosyaAdi ? t.yeniDosyaIster(dosyaAdi) : t.dosyayaKaydedilmedi);

  return (
    <header className={`baslik-cubugu ${odakta ? '' : 'odaksiz'} ${kendiCubugu ? 'dugmeli' : ''}`} data-tauri-drag-region>
      <ProgramMenusu
        k={komutlar}
        tetikleyici={
          <button type="button" className="kimlik" title={`${t.programMenusu} · ${konum}`} aria-label={t.programMenusu}>
            <ParatonerIsareti boyut={20} className="wordmark-isaret" />
            <span className="kimlik-ad">{m.genel.uygulamaAdi}</span>
            <span className="kimlik-dosya">
              {proje.isim || m.genel.projeVarsayilanAdi}
              {kaydedilmemis ? ` · ${t.kaydedilmedi}` : ''}
            </span>
            <ChevronDown size={14} />
          </button>
        }
      />
      <span className="cubuk-ayraci" />
      <div className="cubuk-bolgesi">
        <button type="button" onClick={kaydet} title={dosyaYolu ? t.kaydetYol(dosyaYolu) : t.kaydetIpucu} aria-label={t.kaydet}>
          <Save size={17} /> <span className="cubuk-yazi">{t.kaydet}</span>
        </button>
        <button type="button" className="ikon-kare" onClick={geriAl} disabled={!geriAlinabilir} title={geriAlinabilir ? `${t.geriAl} (Ctrl+Z)` : t.geriAlYok} aria-label={t.geriAl}>
          <Undo2 size={17} />
        </button>
        <button type="button" className="ikon-kare" onClick={yinele} disabled={!yinelenebilir} title={yinelenebilir ? `${t.yinele} (Ctrl+Y)` : t.yineleYok} aria-label={t.yinele}>
          <Redo2 size={17} />
        </button>
      </div>
      <div className="cubuk-boslugu" data-tauri-drag-region />
      <HesapDurumu />
      <span className="cubuk-ayraci" />
      <div className="cubuk-bolgesi">
        <button type="button" onClick={hesapAc} title={t.ayrintiliHesap} aria-label={t.ayrintiliHesap}>
          <Table2 size={17} /> <span className="cubuk-yazi">{t.ayrintiliHesap}</span>
        </button>
        <button type="button" onClick={raporAc} title={t.raporIpucu} aria-label={t.rapor}>
          <FileText size={17} /> <span className="cubuk-yazi">{t.rapor}</span>
        </button>
        <button type="button" className="ikon-kare" onClick={komutlar.ayarlar} title={`${t.ayarlar} (Ctrl+,)`} aria-label={t.ayarlar}>
          <Settings size={17} />
        </button>
      </div>
      {kendiCubugu && <PencereDugmeleri kapli={kapli} />}
    </header>
  );
}
