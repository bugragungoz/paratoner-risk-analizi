// Rastgele ve zorlayıcı projeler: kaydet/aç, hesap, rapor, CSV ve KML her iki dilde bozulmadan üretilir.
import { describe, test, expect } from 'vitest';
import { DOMParser } from '@xmldom/xmldom';
import { Packer } from 'docx';
import JSZip from 'jszip';
import * as ck from '../src/core';
import { metinler } from '../src/dil';
import { raporBelgesi } from '../src/arayuz/rapor/docx';
import { pdfTanimi } from '../src/arayuz/rapor/pdfTanimi';
import { rastgeleProje, rastgeleUretec } from './veri/projeler';

const DILLER = ['tr', 'en'];
const GORSELSIZ = { logo: null, harita: null, imza: null };
const GARIP_METINLER = ['', '   ', '<b>&amp; "tırnak"</b>', '=1+1;"x"\n2. satır', 'Çok uzun ad '.repeat(60), 'İĞÜŞÖÇ ığüşöç 😀', 'a\u0000b\u000bc', ']]>', '${x} %s \\u0041'];

/** Rastgele projeyi eksik, sıfır ve sınır değerlerle ve olağan dışı metinlerle bozar. */
function zorlayiciProje(tohum) {
  const p = rastgeleProje(tohum);
  const r = rastgeleUretec(tohum + 5000);
  const sec = (d) => d[Math.floor(r() * d.length)];
  const belki = (olasilik, islem) => {
    if (r() < olasilik) islem();
  };
  belki(0.2, () => (p.Nk = sec([null, 0, 0.1, 400])));
  belki(0.2, () => (p.deltaT = sec([null, 15, 25, 50, 61])));
  belki(0.3, () => (p.deltaT_modu = 'paratoner'));
  belki(0.3, () => (p.parsel_siniri = p.yapilar[0].poligon));
  p.isim = sec(GARIP_METINLER);
  p.cihaz = sec(GARIP_METINLER);
  for (const y of p.yapilar) {
    belki(0.3, () => (y.isim = sec(GARIP_METINLER)));
    belki(0.15, () => (y.H_m = sec([null, 0, -2, 0.05, 250])));
    belki(0.1, () => (y.poligon = y.poligon.slice(0, sec([0, 1, 2, 3]))));
    belki(0.1, () => (y.poligon = [y.poligon[0], y.poligon[2], y.poligon[1], y.poligon[3]].filter(Boolean)));
    belki(0.1, () => (y.kot_seviyesi_id = 'olmayan-kot'));
    belki(0.15, () => (y[sec(['C1', 'C2', 'C3', 'C4', 'C5'])] = sec([null, 0, 7])));
    belki(0.1, () => ((y.manuelBoyut = true), (y.L_m = sec([null, 0, 1]))));
    belki(0.1, () => (y.gorunur_mu = false));
  }
  for (const pr of p.paratonerler) {
    belki(0.3, () => (pr.isim = sec(GARIP_METINLER)));
    belki(0.15, () => (pr.mast_yuksekligi_m = sec([0, -1, 0.5, 120])));
    belki(0.15, () => (pr.aktif_mi = false));
    belki(0.3, () => (pr.deltaT = sec([null, 30, 60, 99])));
    belki(0.1, () => ((pr.yapi_id = 'olmayan-yapi'), (pr.kot_seviyesi_id = null)));
  }
  belki(0.05, () => (p.yapilar = []));
  belki(0.05, () => (p.paratonerler = []));
  return p;
}

const girdi = (proje) => ({
  firmaAdi: '', tesisAdresi: '', raporTarihi: '25.12.2026', raporNo: '', revizyonlar: [],
  muhendis: { ad: '', unvan: '', sicilNo: '' }, genelSonucNotu: 'a\nb', yapiNotlari: Object.fromEntries(proje.yapilar.map((y) => [y.id, 'not'])),
  haritaVar: false, haritaAtfi: '', uygulama: 'test',
});
const BOZUK = /undefined|NaN|Infinity|\[object/;
const TOHUMLAR = Array.from({ length: 120 }, (_, i) => i + 1);

/** Tırnaklı alanları da okuyan CSV ayrıştırıcı. */
function csvOku(s, ayrac) {
  const satirlar = [['']];
  let tirnak = false;
  for (let i = 0; i < s.length; i++) {
    const satir = satirlar.at(-1);
    if (tirnak) {
      if (s[i] !== '"') satir[satir.length - 1] += s[i];
      else if (s[i + 1] === '"') satir[satir.length - 1] += s[i++];
      else tirnak = false;
    } else if (s[i] === '"') tirnak = true;
    else if (s[i] === ayrac) satir.push('');
    else if (s[i] === '\r' && s[i + 1] === '\n') {
      satirlar.push(['']);
      i++;
    } else satir[satir.length - 1] += s[i];
  }
  return satirlar;
}

describe('Rastgele ve zorlayıcı projeler', { timeout: 60_000 }, () => {
  test('kaydedilip açılan proje aynı kalır, hesap sonucu değişmez', () => {
    for (const t of TOHUMLAR) {
      const p = zorlayiciProje(t);
      const { proje, eskiSurumdenAktarildi } = ck.projeDosyasiOku(ck.projeDosyasiYaz(p, 'test'));
      expect(eskiSurumdenAktarildi).toBe(false);
      expect(ck.projeDosyasiYaz(proje, 'test', new Date(0)), `tohum ${t}`).toBe(ck.projeDosyasiYaz(ck.projeDosyasiOku(ck.projeDosyasiYaz(proje, 'test')).proje, 'test', new Date(0)));
      expect(proje.isim).toBe(p.isim);
      expect(ck.projeyiHesapla(proje), `tohum ${t}`).toEqual(ck.projeyiHesapla(p));
    }
  });

  test('hesap hata vermez; sayısı olmayan yapı "yeterli" sayılmaz; sonuç dilden bağımsızdır', () => {
    for (const t of TOHUMLAR) {
      const p = zorlayiciProje(t);
      const tr = ck.projeyiHesapla(p);
      const en = ck.projeyiHesapla(p, undefined, metinler('en'));
      expect(en.yapilar.map((y) => [y.nihai.kod, y.risk?.E, y.satirlar.map((s) => s.rp)]), `tohum ${t}`).toEqual(tr.yapilar.map((y) => [y.nihai.kod, y.risk?.E, y.satirlar.map((s) => s.rp)]));
      expect(tr.yapilar).toHaveLength(p.yapilar.length);
      for (const y of tr.yapilar) {
        if (!y.risk) expect(y.nihai.kod, `tohum ${t} ${y.yapiId}`).toBe('HESAPLANAMADI');
        else for (const a of ['Ae', 'Ng', 'Nd', 'C', 'Nc', 'E']) expect(Number.isFinite(y.risk[a]), `tohum ${t} ${a}`).toBe(true);
      }
    }
  });

  test('CSV her satırda aynı sayıda alan taşır', () => {
    for (const t of TOHUMLAR) {
      const p = zorlayiciProje(t);
      for (const dil of DILLER) {
        const m = metinler(dil);
        const csv = ck.hesapTablosuCsv(ck.projeyiHesapla(p, undefined, m), m);
        expect(csv).not.toMatch(BOZUK);
        const satirlar = csvOku(csv, m.bicim.csvAyrac);
        for (const s of satirlar) expect(s, `tohum ${t} ${dil}`).toHaveLength(m.rapor.csv.basliklar.length);
      }
    }
  });

  test('rapor metninde boş kalan değer yok; tablo satırları başlıkla aynı genişlikte', () => {
    for (const t of TOHUMLAR) {
      const p = zorlayiciProje(t);
      for (const dil of DILLER) {
        const m = metinler(dil);
        const icerik = ck.raporIcerigi(p, ck.projeyiHesapla(p, undefined, m), girdi(p), m);
        expect(ck.raporMetinleri(icerik).join('\n'), `tohum ${t} ${dil}`).not.toMatch(BOZUK);
        for (const b of icerik.bloklar) {
          if (b.tur !== 'tablo') continue;
          for (const s of b.satirlar) expect(s, `tohum ${t} ${dil}`).toHaveLength(b.genislikler.length);
        }
        expect(() => pdfTanimi(icerik, GORSELSIZ)).not.toThrow();
      }
    }
  });

  test('Word raporu her projede geçerli XML', async () => {
    for (const t of TOHUMLAR.slice(0, 25)) {
      const p = zorlayiciProje(t);
      const icerik = ck.raporIcerigi(p, ck.projeyiHesapla(p), girdi(p));
      const zip = await JSZip.loadAsync(await Packer.toBuffer(raporBelgesi(icerik, GORSELSIZ)));
      for (const ad of Object.keys(zip.files).filter((a) => a.endsWith('.xml'))) {
        const sorunlar = [];
        new DOMParser({ onError: (_d, mesaj) => sorunlar.push(mesaj) }).parseFromString(await zip.files[ad].async('string'), 'text/xml');
        expect(sorunlar, `tohum ${t} ${ad}`).toEqual([]);
      }
    }
  });

  test('KML geçerli XML; boş projeye aktarım hata vermez', () => {
    for (const t of TOHUMLAR) {
      const p = zorlayiciProje(t);
      for (const dil of DILLER) {
        const m = metinler(dil);
        const kml = ck.kmlUret(p, ck.projeyiHesapla(p, undefined, m), m, 'test');
        expect(kml).not.toMatch(BOZUK);
        const sorunlar = [];
        const ayristirici = new DOMParser({ onError: (_d, mesaj) => sorunlar.push(mesaj) });
        const cizilebilir = p.paratonerler.length > 0 || p.yapilar.some((y) => y.poligon.length >= 3);
        if (!cizilebilir) continue;
        const belge = ck.kmlCoz(kml, ayristirici);
        expect(sorunlar, `tohum ${t}`).toEqual([]);
        const bos = ck.yeniProje('Boş');
        const oneri = ck.aktarimOnerisi(belge, bos, m);
        const satirlar = oneri.satirlar.map((s) => ({ ...s, al: s.al && ck.satirHatasi(s, oneri, bos) === null }));
        const temiz = { ...oneri, satirlar: satirlar.map((s) => ({ ...s, al: s.al && ck.satirHatasi(s, { ...oneri, satirlar }, bos) === null })) };
        const { proje } = ck.projeyeAktar(bos, temiz);
        expect(() => ck.projeDosyasiOku(ck.projeDosyasiYaz(proje, 'test'))).not.toThrow();
        expect(() => ck.projeyiHesapla(proje, undefined, m)).not.toThrow();
      }
    }
  });
});
