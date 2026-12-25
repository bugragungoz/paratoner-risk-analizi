// Sınır durumları: uzun metinler, yinelenen köşeler, denetim karakterleri, İngilizce KML biçimi ve ad sırası.
import { describe, test, expect } from 'vitest';
import { DOMParser } from '@xmldom/xmldom';
import JSZip from 'jszip';
import { Packer } from 'docx';
import * as ck from '../src/core';
import { metinler } from '../src/dil';
import { raporBelgesi } from '../src/arayuz/rapor/docx';
import { kanitSenaryosu } from './veri/projeler';

const TR = metinler('tr');
const EN = metinler('en');
const coz = (xml) => ck.kmlCoz(xml, new DOMParser());
const gidisDonus = (p) => ck.projeDosyasiOku(ck.projeDosyasiYaz(p, 'test')).proje;

describe('Proje dosyası hiçbir metni sessizce kısaltmaz', () => {
  test('uzun adres, açıklama ve 50\'den çok revizyon aynen geri okunur', () => {
    const p = gidisDonus(kanitSenaryosu());
    p.tesis_adresi = 'Ş'.repeat(2000);
    p.kot_seviyeleri[0].aciklama = 'a'.repeat(900);
    p.revizyonlar = Array.from({ length: 70 }, (_, i) => ({ no: String(i), tarih: '01.01.2026', aciklama: `Değişiklik ${i}` }));
    expect(gidisDonus(p)).toEqual(p);
  });
});

describe('KML: yinelenen köşe', () => {
  const kml = (k) => `<kml xmlns="http://www.opengis.net/kml/2.2"><Placemark><name>Depo</name><Polygon><outerBoundaryIs><LinearRing><coordinates>${k}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></kml>`;
  test('art arda aynı köşe ve kapanış noktası atılır; yapı "kendini kesiyor" sayılmaz', () => {
    const g = coz(kml('35,39 35.001,39 35.001,39 35.001,39.001 35,39.001 35,39 35,39')).ogeler[0].geometri;
    expect(g.poligon).toEqual([{ lat: 39, lng: 35 }, { lat: 39, lng: 35.001 }, { lat: 39.001, lng: 35.001 }, { lat: 39.001, lng: 35 }]);
    expect(ck.poligonKendiniKesiyorMu(g.poligon)).toBe(false);
  });
  test('iki farklı noktadan oluşan halka yapı sayılmaz', () => {
    expect(coz(kml('35,39 35,39 35.001,39 35,39')).ogeler).toHaveLength(0);
  });
  test('art arda olmayan aynı köşe (8 biçimi) korunur ve kesişme olarak bulunur', () => {
    const g = coz(kml('35,39 35.001,39.001 35.002,39 35.002,39.002 35.001,39.001 35,39.002 35,39')).ogeler[0].geometri;
    expect(g.poligon).toHaveLength(6);
  });
});

describe('KML: sayılar seçilen dilde yazılır', () => {
  const aciklamalar = (m) => coz(ck.kmlUret(kanitSenaryosu(), ck.projeyiHesapla(kanitSenaryosu(), undefined, m), m, 'test')).ogeler.map((o) => o.aciklama).join('\n');
  test('İngilizcede ondalık nokta, Türkçede ondalık virgül', () => {
    expect(aciklamalar(EN)).toMatch(/\d\.\d/);
    expect(aciklamalar(EN)).not.toMatch(/\d,\d/);
    expect(aciklamalar(TR)).toMatch(/\d,\d/);
  });
});

describe('Denetim karakterleri ve satır sonları', () => {
  const ad = 'Depo\u000BKuzey\u0001';
  test('KML geçerli XML kalır', () => {
    const p = { ...kanitSenaryosu(), isim: ad };
    const xml = ck.kmlUret(p, ck.projeyiHesapla(p), TR, 'test');
    expect(xml).toContain('Depo Kuzey');
    // eslint-disable-next-line no-control-regex
    expect(xml).not.toMatch(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/);
  });
  test('Word belgesi geçerli kalır ve çok satırlı not satırlarını korur', async () => {
    const p = { ...kanitSenaryosu(), isim: ad };
    const icerik = ck.raporIcerigi(p, ck.projeyiHesapla(p), {
      firmaAdi: '', tesisAdresi: '', raporTarihi: '01.01.2026', raporNo: '', revizyonlar: [], muhendis: { ad: '', unvan: '', sicilNo: '' },
      genelSonucNotu: 'Birinci satır\nİkinci satır', yapiNotlari: {}, haritaVar: false, haritaAtfi: '', uygulama: 'test',
    });
    const zip = await JSZip.loadAsync(await Packer.toBuffer(raporBelgesi(icerik, { logo: null, harita: null, imza: null })));
    for (const dosya of ['word/document.xml', 'docProps/core.xml', 'word/header1.xml']) {
      // eslint-disable-next-line no-control-regex
      expect(await zip.file(dosya).async('string')).not.toMatch(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/);
    }
    expect(await zip.file('word/document.xml').async('string')).toMatch(/Birinci satır<\/w:t><\/w:r><w:r>(?:(?!<w:t[ >]).)*<w:br\/>(?:(?!<w:t[ >]).)*<w:t[^>]*>İkinci satır/);
  });
});

describe('Yeni paratoner adı', () => {
  test('silmeden sonra kullanılan ad yeniden önerilmez', () => {
    expect(ck.siradakiAd('P', [])).toBe('P1');
    expect(ck.siradakiAd('P', ['P2', 'P3'])).toBe('P4');
    expect(ck.siradakiAd('P', ['p7 ', 'Pano 9', 'Kuzey', 'P2a'])).toBe('P8');
  });
});
