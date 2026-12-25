// Projeyi değiştiren işlemler: yalnızca hedef öğe değişir, girdi proje yerinde kalır.
import { describe, test, expect } from 'vitest';
import * as eylem from '../src/arayuz/durum/eylemler';
import { rastgeleProje } from './veri/projeler';

const dondur = (o) => {
  if (o && typeof o === 'object') Object.values(Object.freeze(o)).forEach(dondur);
  return o;
};
const proje = dondur(rastgeleProje(7));
const [pr] = proje.paratonerler;
const [yapi] = proje.yapilar;
const [kot] = proje.kot_seviyeleri;

describe('Proje işlemleri', () => {
  test.each([
    ['projeAdi', eylem.projeAdi('Yeni'), 'isim', 'Yeni'],
    ['nkAyarla', eylem.nkAyarla(12.5), 'Nk', 12.5],
    ['deltaTModuAyarla', eylem.deltaTModuAyarla('paratoner'), 'deltaT_modu', 'paratoner'],
    ['tesisAdresiAyarla', eylem.tesisAdresiAyarla('Adres'), 'tesis_adresi', 'Adres'],
    ['raporNoAyarla', eylem.raporNoAyarla('R-1'), 'rapor_no', 'R-1'],
    ['parselAyarla', eylem.parselAyarla(yapi.poligon), 'parsel_siniri', yapi.poligon],
  ])('%s yalnızca kendi alanını değiştirir', (_ad, islem, alan, deger) => {
    expect(islem(proje)).toEqual({ ...proje, [alan]: deger });
  });

  test('ΔT seçilince eski sürüm onayı kalkar, ΔT silinince kalkmaz', () => {
    const bekleyen = { ...proje, deltaT_onay_gerekli: true };
    expect(eylem.deltaTAyarla(45)(bekleyen)).not.toHaveProperty('deltaT_onay_gerekli');
    expect(eylem.deltaTAyarla(null)(bekleyen).deltaT_onay_gerekli).toBe(true);
  });

  test('paratoner ekleme, taşıma, güncelleme ve silme', () => {
    const yeni = { ...pr, id: 'yeni', isim: 'Yeni' };
    const eklenen = eylem.paratonerEkle(yeni)(proje);
    expect(eklenen.paratonerler).toEqual([...proje.paratonerler, yeni]);
    const tasinan = eylem.paratonerTasi('yeni', { lat: 1, lng: 2, fazla: 3 })(eklenen).paratonerler;
    expect(tasinan.at(-1)).toEqual({ ...yeni, lat: 1, lng: 2 });
    expect(tasinan.slice(0, -1)).toEqual(proje.paratonerler);
    expect(eylem.paratonerGuncelle(pr.id, { isim: 'X' })(proje).paratonerler[0]).toEqual({ ...pr, isim: 'X' });
    expect(eylem.paratonerSil('yeni')(eklenen)).toEqual(proje);
  });

  test('görünürlük iki geçişte eski haline döner; alanı olmayan öğe görünür sayılır', () => {
    const { gorunur_mu: _g, ...alansiz } = yapi;
    const p = { ...proje, yapilar: [alansiz] };
    const gizli = eylem.yapiGorunurlukGecis(yapi.id)(p);
    expect(gizli.yapilar[0].gorunur_mu).toBe(false);
    expect(eylem.yapiGorunurlukGecis(yapi.id)(gizli).yapilar[0].gorunur_mu).toBe(true);
  });

  test('köşe düzenleme yalnızca o yapının poligonunu değiştirir', () => {
    const yeni = yapi.poligon.map((n) => ({ ...n, lat: n.lat + 0.001 }));
    const sonuc = eylem.poligonGuncelle(yapi.id, yeni)(proje);
    expect(sonuc.yapilar[0]).toEqual({ ...yapi, poligon: yeni });
    expect(sonuc.yapilar.slice(1)).toEqual(proje.yapilar.slice(1));
  });

  test('kot düzenlenir; kullanılmayan kot silinir', () => {
    const yeni = { id: 'bos', isim: 'Boş', taban_kottan_yukseklik_m: 3 };
    const p = eylem.kotEkle(yeni)(proje);
    expect(eylem.kotDuzenle(kot.id, { isim: 'Z' })(p).kot_seviyeleri[0]).toEqual({ ...kot, isim: 'Z' });
    expect(eylem.kotSil('bos')(p)).toEqual(proje);
  });

  test('altlık yokken kısmi güncelleme projeyi değiştirmez', () => {
    expect(eylem.altlikGuncelle({ opaklik: 0.5 })(proje)).toBe(proje);
    const altlik = { yol: null, ad: 'a.dxf', opaklik: 1 };
    const p = eylem.altlikAyarla(altlik)(proje);
    expect(eylem.altlikGuncelle({ opaklik: 0.5 })(p).altlik).toEqual({ ...altlik, opaklik: 0.5 });
  });
});
