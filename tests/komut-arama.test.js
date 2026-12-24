import { describe, expect, test } from 'vitest';
import { komutBul } from '../src/arayuz/durum/komutBul';

const K = [
  { ad: 'Kaydet', yer: 'Ctrl+S', yap() {} },
  { ad: 'Farklı kaydet…', yer: '', yap() {} },
  { ad: 'Mesafe ölç', es: 'uzaklık', yer: '', yap() {} },
  { ad: 'Tema', es: 'koyu açık dark light', yer: '', yap() {} },
  { ad: 'İçe aktar', yer: '', yap() {} },
];
const bul = (q) => komutBul(K, q).map((k) => k.ad);

describe('Komut arama', () => {
  test('boş aramada hepsi, sırası değişmeden', () => expect(bul('  ')).toEqual(K.map((k) => k.ad)));
  test('Türkçe harf ve büyük harf farkı aranmaz', () => {
    expect(bul('OLC')).toEqual(['Mesafe ölç']);
    expect(bul('ice')).toEqual(['İçe aktar']);
    expect(bul('FARKLI')).toEqual(['Farklı kaydet…']);
  });
  test('eş anlamlı bulunur', () => expect(bul('dark')).toEqual(['Tema']));
  test('adı öyle başlayan önce gelir, bütün sözcükler aranır', () => {
    expect(bul('kaydet')).toEqual(['Kaydet', 'Farklı kaydet…']);
    expect(bul('kaydet farkli')).toEqual(['Farklı kaydet…']);
    expect(bul('yok')).toEqual([]);
  });
});
