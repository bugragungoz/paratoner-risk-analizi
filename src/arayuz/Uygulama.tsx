import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { projeOrtasi, yeniKotSeviyesi, type LatLng, type Paratoner, type Seviye, type Yapi } from '../core';
import { kotEkle, paratonerEkle, paratonerGuncelle, paratonerTasi, parselAyarla, poligonGuncelle, yapiEkle, yapiGuncelle } from './durum/eylemler';
import { useProje } from './durum/ProjeSaglayici';
import { useDosyaIslemleri } from './durum/useDosyaIslemleri';
import { Harita, type AltlikGorunumu, type CizimModu, type HaritaApi, type HaritaGorunumu } from './harita/Harita';
import { useMetinler } from './ortak/useMetinler';
import { useEtkilesim } from './ortak/Etkilesim';
import { CizimModuPaneli } from './paneller/CizimModuPaneli';
import { DurumCubugu } from './paneller/DurumCubugu';
import { GorunumPaneli } from './paneller/GorunumPaneli';
import { KotPaneli } from './paneller/KotPaneli';
import { Lejant } from './paneller/Lejant';
import { OgeListesi } from './paneller/OgeListesi';
import { ProjeParametreleriPaneli } from './paneller/ProjeParametreleriPaneli';
import { Sorumluluk } from './paneller/Sorumluluk';
import { AcilisPenceresi } from './pencereler/AcilisPenceresi';
import { AyarlarPenceresi, type AyarSekmesi } from './pencereler/AyarlarPenceresi';
import { HesapTablosu } from './pencereler/HesapTablosu';
import { ParatonerFormu } from './pencereler/ParatonerFormu';
import { RaporSihirbazi } from './pencereler/RaporSihirbazi';
import { KmlIceAktarPenceresi } from './pencereler/KmlIceAktarPenceresi';
import { DxfKilavuzuPenceresi } from './pencereler/DxfKilavuzuPenceresi';
import { AltlikPaneli } from './paneller/AltlikPaneli';
import { useAltlik } from './durum/useAltlik';
import { useAltligaYaz } from './durum/useAltligaYaz';
import { useKmlIslemleri } from './durum/useKmlIslemleri';
import { StreetViewPaneli } from './pencereler/StreetViewPaneli';
import { KomutArama } from './pencereler/KomutArama';
import type { Komut } from './durum/komutBul';
import { BosEkran } from './paneller/BosEkran';
import { BOYUTLAR } from './durum/ayarlar';
import { useGuncelleme } from './durum/useGuncelleme';
import { usePencereAyari } from './durum/usePencereAyari';
import { KosullarPenceresi } from './pencereler/KosullarPenceresi';
import { KOSUL_SURUMU } from './ortak/yasal';
import { KisayollarPenceresi } from './pencereler/KisayollarPenceresi';
import { YapiFormu } from './pencereler/YapiFormu';
import { baslangicDosyasi, dosyaAcmaIstegiDinle, pencere, tauriMi } from './platform/tauri';
import { BaslikCubugu } from './ustbar/BaslikCubugu';
import { SagTikMenu } from './ustbar/SagTikMenu';
import { HaritaAraclari } from './ustbar/HaritaAraclari';
import type { ProgramKomutlari } from './ustbar/ProgramMenusu';

const ilkGorunum = (): HaritaGorunumu => ({ hEsikleri: new Set<number>(), seviyeler: new Set<Seviye>(['IV']), izolasyon: false, odakYapiId: null });

export function Uygulama() {
  const { proje, guncelle, geriAl, yinele, kaydedilmemis, acilisNotu, ayarlar, ayarGuncelle } = useProje();
  const { onayla, bildir } = useEtkilesim();
  const m = useMetinler();
  const haritaRef = useRef<HaritaApi | null>(null);

  const [mod, setMod] = useState<CizimModu>('yok');
  const [gorunum, setGorunum] = useState<HaritaGorunumu>(ilkGorunum);
  const [olcum, setOlcum] = useState<number | null>(null);
  const [streetView, setStreetView] = useState<LatLng | null>(null);
  const [yeniParatonerKonumu, setYeniParatonerKonumu] = useState<LatLng | null>(null);
  const [duzenlenenParatoner, setDuzenlenenParatoner] = useState<Paratoner | null>(null);
  const [yeniYapiPoligonu, setYeniYapiPoligonu] = useState<LatLng[] | null>(null);
  const [duzenlenenYapi, setDuzenlenenYapi] = useState<Yapi | null>(null);
  const [poligonDuzenlenen, setPoligonDuzenlenen] = useState<string | null>(null);
  const [acikPencere, setAcikPencere] = useState<'hesap' | 'rapor' | 'ayarlar' | 'kisayollar' | 'dxfKilavuzu' | 'komut' | null>(null);
  const [ayarSekmesi, setAyarSekmesi] = useState<AyarSekmesi>('gorunum');
  const pencereAyari = usePencereAyari();

  // Yalnızca geliştirme modunda: tarayıcıda uçtan uca test için harita API'si.
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __haritaApi?: typeof haritaRef }).__haritaApi = haritaRef;
  }, []);

  /** Başka bir proje yüklenince görünüm ve düzenleme durumu sıfırlanır. */
  const durumuSifirla = useCallback(() => {
    setMod('yok');
    setGorunum(ilkGorunum());
    setPoligonDuzenlenen(null);
    setStreetView(null);
    setOlcum(null);
    setYeniParatonerKonumu(null);
    setDuzenlenenParatoner(null);
    setYeniYapiPoligonu(null);
    setDuzenlenenYapi(null);
    setAcikPencere(null);
  }, []);
  const acildi = useCallback(() => {
    durumuSifirla();
    setTimeout(() => haritaRef.current?.projeyeOdakla(), 100);
  }, [durumuSifirla]);
  const yeniBasladi = useCallback(() => {
    durumuSifirla();
    haritaRef.current?.turkiye();
  }, [durumuSifirla]);
  const dosya = useDosyaIslemleri({ acildi, yeniBasladi });
  const kml = useKmlIslemleri();
  const altlik = useAltlik(
    () => ({ harita: haritaRef.current?.merkez() ?? null, proje: projeOrtasi(proje) }),
    () => setTimeout(() => haritaRef.current?.altligaGit(), 150),
  );
  const altligaYaz = useAltligaYaz();
  const altlikGorunumu = useMemo<AltlikGorunumu | null>(
    () => (altlik.ayar && altlik.cozum ? { cozum: altlik.cozum, ayar: altlik.ayar } : null),
    [altlik.ayar, altlik.cozum],
  );
  const { kaydet, farkliKaydet, ac, yeni } = dosya;

  // Pencere başlığı: proje adı ve kaydedilmemiş değişiklik işareti (•).
  useEffect(() => {
    pencere.baslikAyarla(m.genel.pencereBasligi(proje.isim || m.genel.projeVarsayilanAdi, kaydedilmemis)).catch(() => {});
  }, [proje.isim, kaydedilmemis, m]);

  // Masaüstünde pencere kapatılırken kaydedilmemiş değişiklik sorulur.
  // Proje dosyasına çift tıklanarak açıldıysa ya da açıkken başka bir dosyaya çift tıklandıysa.
  const sonDosyaAcRef = useRef(dosya.sonDosyaAc);
  useLayoutEffect(() => {
    sonDosyaAcRef.current = dosya.sonDosyaAc;
  });
  useEffect(() => {
    let kaldir: (() => void) | undefined;
    let iptal = false;
    void baslangicDosyasi().then((yol) => {
      if (yol && !iptal) void sonDosyaAcRef.current(yol);
    });
    void dosyaAcmaIstegiDinle((yol) => void sonDosyaAcRef.current(yol)).then((k) => (iptal ? k() : (kaldir = k)));
    return () => {
      iptal = true;
      kaldir?.();
    };
  }, []);

  const kosullarKabul = ayarlar.kosullarKabul === KOSUL_SURUMU;
  const kapanisIzni = useRef(false);
  const kapanisaIzinVer = useCallback(() => {
    kapanisIzni.current = true;
  }, []);
  const guncelleme = useGuncelleme({ acilistaSor: ayarlar.guncellemeSor && kosullarKabul, degisiklikleriKoru: dosya.degisiklikleriKoru, kapanisaIzinVer });

  const koru = useRef(dosya.degisiklikleriKoru);
  useLayoutEffect(() => {
    koru.current = dosya.degisiklikleriKoru;
  });
  useEffect(() => {
    let kaldir: (() => void) | undefined;
    let iptal = false;
    pencere
      .kapanisiDinle(async () => kapanisIzni.current || koru.current())
      .then((k) => (iptal ? k() : (kaldir = k)))
      .catch((e) => console.error('Kapanış dinlenemedi:', e));
    return () => {
      iptal = true;
      kaldir?.();
    };
  }, []);

  const ayarlariAc = useCallback((sekme: AyarSekmesi = 'gorunum') => {
    setAyarSekmesi(sekme);
    setAcikPencere('ayarlar');
  }, []);

  const modSec = useCallback(
    async (yeniMod: CizimModu) => {
      if (yeniMod === 'yapi' && proje.kot_seviyeleri.length === 0) {
        await onayla({ baslik: m.cizim.onceKot, aciklama: m.cizim.onceKotAciklama, yalnizBilgi: true });
        return;
      }
      setMod((mevcut) => (mevcut === yeniMod ? 'yok' : yeniMod));
    },
    [proje.kot_seviyeleri.length, onayla, m],
  );

  /** Boş projede ilk adım: gerekirse zemin kotunu ekler, sonra yapı çizimini başlatır. */
  function ilkYapiyaBasla() {
    if (proje.kot_seviyeleri.length === 0) {
      guncelle(kotEkle(yeniKotSeviyesi(m.bosEkran.zemin, 0, '')));
      bildir(m.bosEkran.zeminEklendi);
    }
    setMod('yapi');
  }

  /** Yapı, paratoner ya da KML formu açıkken geri alma kapalıdır: form, açıldığı andaki öğeyi kaydeder. */
  const formAcik = !!(yeniParatonerKonumu || duzenlenenParatoner || yeniYapiPoligonu || duzenlenenYapi || kml.onizleme);

  // Genel klavye kısayolları. Çizim modlarında Ctrl+Z haritaya aittir (son noktayı geri alır).
  useEffect(() => {
    function tus(e: KeyboardEvent) {
      if (!kosullarKabul) return;
      const hedef = e.target as HTMLElement | null;
      const yaziyor = !!hedef && (hedef.tagName === 'INPUT' || hedef.tagName === 'TEXTAREA' || hedef.isContentEditable);
      const cizimde = mod === 'yapi' || mod === 'parsel' || mod === 'olcum';
      const ctrl = e.ctrlKey || e.metaKey;
      // Basılı tutulan tuş kaydetmeyi ya da dosya penceresini art arda başlatmasın.
      if (ctrl && e.repeat && ['s', 'o', 'n'].includes(e.key.toLowerCase())) return e.preventDefault();
      if (ctrl && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (e.shiftKey) farkliKaydet();
        else kaydet();
      } else if (ctrl && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        ac();
      } else if (ctrl && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        yeni();
      } else if (ctrl && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setAcikPencere('rapor');
      } else if (ctrl && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAcikPencere('komut');
      } else if (ctrl && e.key === ',') {
        e.preventDefault();
        ayarlariAc();
      } else if (ctrl && tauriMi() && ['+', '=', '-', '0'].includes(e.key)) {
        // Tarayıcıda bu tuşlar tarayıcının kendi yakınlaştırmasıdır.
        e.preventDefault();
        const i = BOYUTLAR.findIndex((b) => b === ayarlar.boyut) + (e.key === '-' ? -1 : 1);
        const boyut = e.key === '0' ? 100 : BOYUTLAR[i];
        if (boyut) ayarGuncelle({ boyut });
      } else if (e.key === 'F1') {
        e.preventDefault();
        setAcikPencere('kisayollar');
      } else if (ctrl && e.key.toLowerCase() === 'z' && !e.shiftKey && !yaziyor && !cizimde && !formAcik) {
        e.preventDefault();
        geriAl();
      } else if (ctrl && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z')) && !yaziyor && !cizimde && !formAcik) {
        e.preventDefault();
        yinele();
      } else if (e.key === 'F11') {
        e.preventDefault();
        pencere.tamEkranGecis();
      }
    }
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [mod, formAcik, kaydet, farkliKaydet, ac, yeni, geriAl, yinele, ayarlariAc, ayarlar.boyut, ayarGuncelle, kosullarKabul]);

  function poligonDuzenlemeBitir() {
    const id = poligonDuzenlenen;
    setPoligonDuzenlenen(null);
    const yapi = proje.yapilar.find((y) => y.id === id);
    if (yapi) setDuzenlenenYapi(yapi);
  }

  const program: ProgramKomutlari = {
    yeni: () => void yeni(),
    ac: () => void ac(),
    sonDosyaAc: (yol) => void dosya.sonDosyaAc(yol),
    farkliKaydet: () => void farkliKaydet(),
    kmlIceAktar: () => void kml.iceAktar(),
    kmlDisaAktar: () => void kml.disaAktar(),
    altlikEkle: () => void altlik.ekle(),
    dxfYaz: () => void altligaYaz.yaz(),
    kayitlariAc: () => ayarlariAc('kayitlar'),
    kisayollar: () => setAcikPencere('kisayollar'),
    komutAra: () => setAcikPencere('komut'),
    dxfKilavuzu: () => setAcikPencere('dxfKilavuzu'),
    ayarlar: () => ayarlariAc(),
    cikis: () => void pencere.kapat(),
  };

  function komutlar(): Komut[] {
    const { ust: t, komut: k, ayarlar: a, sagTik, cizim } = m;
    const ayar = (sekme: AyarSekmesi, bolum: string, ad: string, es?: string): Komut => ({ ad, yer: k.ayarda(bolum), yap: () => ayarlariAc(sekme), ...(es && { es }) });
    const cizimKomutu = (md: 'paratoner' | 'yapi' | 'parsel' | 'olcum' | 'streetview', es?: string): Komut => ({ ad: cizim[md], yer: k.panelde, yap: () => void modSec(md), ...(es && { es }) });
    return [
      { ad: t.yeniProje, es: k.es.yeni, yer: 'Ctrl+N', yap: program.yeni },
      { ad: t.ac, es: k.es.ac, yer: 'Ctrl+O', yap: program.ac },
      { ad: t.kaydet, es: k.es.kaydet, yer: 'Ctrl+S', yap: () => void kaydet() },
      { ad: t.farkliKaydet, es: k.es.kaydet, yer: 'Ctrl+Shift+S', yap: program.farkliKaydet },
      { ad: t.rapor, es: k.es.rapor, yer: 'Ctrl+E', yap: () => setAcikPencere('rapor') },
      { ad: t.ayrintiliHesap, es: k.es.hesap, yer: k.cubukta, yap: () => setAcikPencere('hesap') },
      cizimKomutu('yapi'),
      cizimKomutu('paratoner'),
      cizimKomutu('parsel'),
      cizimKomutu('olcum', k.es.olcum),
      cizimKomutu('streetview'),
      { ad: t.geriAl, yer: 'Ctrl+Z', yap: geriAl },
      { ad: t.yinele, yer: 'Ctrl+Y', yap: yinele },
      { ad: m.kml.iceAktar, es: k.es.kml, yer: k.menude, yap: program.kmlIceAktar },
      { ad: m.kml.disaAktar, es: k.es.kml, yer: k.menude, yap: program.kmlDisaAktar },
      { ad: m.altlik.menu, es: k.es.dxf, yer: k.menude, yap: program.altlikEkle },
      { ad: m.dxf.menu, es: k.es.dxf, yer: k.menude, yap: program.dxfYaz },
      { ad: sagTik.projeyeOdakla, es: k.es.odakla, yer: k.haritada, yap: () => haritaRef.current?.projeyeOdakla() },
      { ad: sagTik.turkiye, yer: k.haritada, yap: () => haritaRef.current?.turkiye() },
      { ad: t.tamEkran, yer: 'F11', yap: () => void pencere.tamEkranGecis() },
      { ad: t.kisayollar, es: k.es.kisayollar, yer: 'F1', yap: program.kisayollar },
      { ad: t.dxfKilavuzu, es: k.es.dxf, yer: k.menude, yap: program.dxfKilavuzu },
      ayar('gorunum', a.sekmeGorunum, a.tema, k.es.tema),
      ayar('gorunum', a.sekmeGorunum, a.boyut, k.es.boyut),
      ayar('gorunum', a.sekmeGorunum, a.pencere, k.es.pencere),
      ayar('gorunum', a.sekmeGorunum, a.dil, k.es.dil),
      ayar('proje', a.sekmeProje, a.nk, k.es.nk),
      ayar('proje', a.sekmeProje, a.deltaTBaslik, k.es.deltaT),
      ayar('proje', a.sekmeProje, a.cihaz),
      ayar('proje', a.sekmeProje, a.cemberler),
      ayar('proje', a.sekmeProje, a.tesisAdresi),
      ayar('profiller', a.sekmeProfiller, a.sekmeProfiller, k.es.profil),
      ayar('rapor', a.sekmeRapor, a.firma, k.es.firma),
      ayar('harita', a.sekmeHarita, a.sekmeHarita, k.es.harita),
      ayar('kayitlar', a.sekmeKayitlar, a.kayitlar, k.es.kayit),
      ayar('hakkinda', a.sekmeHakkinda, m.guncelleme.baslik, k.es.guncelleme),
      ayar('hakkinda', a.sekmeHakkinda, a.sekmeHakkinda, k.es.hakkinda),
    ];
  }

  const bos = proje.yapilar.length === 0 && proje.paratonerler.length === 0 && !altlik.ayar && mod === 'yok' && olcum === null && !streetView;

  return (
    <div className="uygulama">
      <BaslikCubugu
        komutlar={program}
        kaydet={() => void kaydet()}
        hesapAc={() => setAcikPencere('hesap')}
        raporAc={() => setAcikPencere('rapor')}
        sistemCubugu={pencereAyari.ayar?.sistemCubugu ?? false}
      />
      <SagTikMenu projeyeOdakla={() => haritaRef.current?.projeyeOdakla()} turkiye={() => haritaRef.current?.turkiye()} />

      <div className="govde">
        <aside className="yan-panel">
          <CizimModuPaneli mod={mod} modSec={modSec} />
          <ProjeParametreleriPaneli ayarlariAc={() => ayarlariAc('proje')} />
          <KotPaneli />
          <OgeListesi paratonerDuzenle={setDuzenlenenParatoner} yapiDuzenle={setDuzenlenenYapi} />
          <GorunumPaneli gorunum={gorunum} degistir={setGorunum} />
          <AltlikPaneli altlik={altlik} altligaGit={() => haritaRef.current?.altligaGit()} />
          <Sorumluluk />
        </aside>

        <main className="harita-alani">
          <Harita
            ref={haritaRef}
            mod={mod}
            altlik={altlikGorunumu}
            moddanCik={() => setMod('yok')}
            gorunum={gorunum}
            poligonDuzenlenenYapiId={poligonDuzenlenen}
            streetViewKonumu={streetView}
            onParatonerKonumu={setYeniParatonerKonumu}
            onYapiPoligonu={setYeniYapiPoligonu}
            onParselPoligonu={(n) => {
              guncelle(parselAyarla(n));
              setMod('yok');
            }}
            onOlcum={setOlcum}
            onStreetView={(k) => {
              setStreetView(k);
              setMod('yok');
            }}
            onOgeTikla={(tur, id) => {
              if (tur === 'yapi' && gorunum.izolasyon) return setGorunum({ ...gorunum, odakYapiId: id });
              if (tur === 'yapi') setDuzenlenenYapi(proje.yapilar.find((y) => y.id === id) ?? null);
              else setDuzenlenenParatoner(proje.paratonerler.find((p) => p.id === id) ?? null);
            }}
            onParatonerTasi={(id, k) => guncelle(paratonerTasi(id, k))}
            onPoligonGuncelle={(id, poligon) => guncelle(poligonGuncelle(id, poligon))}
          />
          <HaritaAraclari git={(lat, lng) => haritaRef.current?.git(lat, lng)} merkez={() => haritaRef.current?.merkez() ?? null} />
          {bos ? <BosEkran basla={ilkYapiyaBasla} ac={program.ac} /> : <Lejant gorunum={gorunum} />}
          {olcum !== null && <div className="olcut-sonuc">{m.cizim.toplamMesafe(m.bicim.sayi(olcum))}</div>}
          {poligonDuzenlenen && (
            <div className="olcut-sonuc">
              {m.cizim.poligonDuzenle}
              <button className="mini-buton sol-bosluk" onClick={poligonDuzenlemeBitir}>
                {m.cizim.bitir}
              </button>
            </div>
          )}
          {streetView && <StreetViewPaneli konum={streetView} kapat={() => setStreetView(null)} ayarlariAc={() => ayarlariAc('harita')} />}
        </main>
      </div>
      <DurumCubugu
        hesapTablosuAc={() => setAcikPencere('hesap')}
        ayarlariAc={() => ayarlariAc('proje')}
        hakkindaAc={() => ayarlariAc('hakkinda')}
        guncelleme={guncelleme.asama}
      />

      {(yeniParatonerKonumu || duzenlenenParatoner) && (
        <ParatonerFormu
          key={duzenlenenParatoner?.id ?? 'yeni'}
          konum={yeniParatonerKonumu}
          duzenlenen={duzenlenenParatoner}
          kapat={() => {
            setYeniParatonerKonumu(null);
            setDuzenlenenParatoner(null);
          }}
          kaydet={(pr) => {
            if (duzenlenenParatoner) guncelle(paratonerGuncelle(pr.id, pr));
            else {
              guncelle(paratonerEkle(pr));
              setMod('yok');
            }
            setYeniParatonerKonumu(null);
            setDuzenlenenParatoner(null);
          }}
        />
      )}

      {(yeniYapiPoligonu || duzenlenenYapi) && (
        <YapiFormu
          key={duzenlenenYapi?.id ?? 'yeni'}
          poligon={yeniYapiPoligonu}
          duzenlenen={duzenlenenYapi}
          kapat={() => {
            setYeniYapiPoligonu(null);
            setDuzenlenenYapi(null);
          }}
          kaydet={(y) => {
            if (duzenlenenYapi) guncelle(yapiGuncelle(y.id, y));
            else {
              guncelle(yapiEkle(y));
              setMod('yok');
            }
            setYeniYapiPoligonu(null);
            setDuzenlenenYapi(null);
          }}
          poligonDuzenle={(id) => {
            setDuzenlenenYapi(null);
            setPoligonDuzenlenen(id);
          }}
        />
      )}

      {acikPencere === 'hesap' && <HesapTablosu kapat={() => setAcikPencere(null)} />}
      {acikPencere === 'rapor' && <RaporSihirbazi kapat={() => setAcikPencere(null)} harita={haritaRef} />}
      {acikPencere === 'ayarlar' && (
        <AyarlarPenceresi
          kapat={() => setAcikPencere(null)}
          sekme={ayarSekmesi}
          sekmeSec={setAyarSekmesi}
          pencere={pencereAyari}
          guncelleme={guncelleme}
          kurtarmaAc={dosya.kurtarmaAc}
          dxfKilavuzuAc={program.dxfKilavuzu}
          kisayollarAc={program.kisayollar}
        />
      )}
      {acikPencere === 'komut' && <KomutArama komutlar={komutlar()} kapat={() => setAcikPencere(null)} />}
      {acikPencere === 'kisayollar' && <KisayollarPenceresi kapat={() => setAcikPencere(null)} />}
      {acikPencere === 'dxfKilavuzu' && <DxfKilavuzuPenceresi kapat={() => setAcikPencere(null)} />}
      {kml.onizleme && (
        <KmlIceAktarPenceresi
          belge={kml.onizleme.belge}
          dosyaAdi={kml.onizleme.dosyaAdi}
          kapat={kml.onizlemeKapat}
          eklendi={() => setTimeout(() => haritaRef.current?.projeyeOdakla(), 100)}
        />
      )}
      {acilisNotu && <AcilisPenceresi not={acilisNotu} />}
      {!kosullarKabul && <KosullarPenceresi kabulEt={() => ayarGuncelle({ kosullarKabul: KOSUL_SURUMU })} />}
    </div>
  );
}
