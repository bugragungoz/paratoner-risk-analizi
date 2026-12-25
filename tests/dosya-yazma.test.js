// Masaüstünde proje dosyasına yazma: istekler sırayla gider, hatalı yazma sonrakini durdurmaz.
import { beforeEach, describe, test, expect, vi } from 'vitest';

const istekler = [];
vi.mock('@tauri-apps/api/core', () => ({
  invoke: (komut, veri) => new Promise((coz, red) => istekler.push({ komut, ...veri, coz, red })),
}));
const { projeDosyasiYaz } = await import('../src/arayuz/platform/tauri');
const bekle = () => new Promise((coz) => setTimeout(coz, 0));

describe('projeDosyasiYaz', () => {
  beforeEach(() => void (istekler.length = 0));

  test('ikinci yazma birincisi bitmeden başlamaz', async () => {
    const a = projeDosyasiYaz('C:\\a.ptproj', '1');
    const b = projeDosyasiYaz('C:\\a.ptproj', '2');
    await bekle();
    expect(istekler.map((i) => i.icerik)).toEqual(['1']);
    istekler[0].coz();
    await a;
    await bekle();
    expect(istekler.map((i) => i.icerik)).toEqual(['1', '2']);
    istekler[1].coz();
    await b;
  });

  test('başarısız yazma yalnızca kendi çağırana hata verir', async () => {
    const a = projeDosyasiYaz('C:\\a.ptproj', '1');
    const b = projeDosyasiYaz('C:\\a.ptproj', '2');
    await bekle();
    istekler[0].red(new Error('disk dolu'));
    await expect(a).rejects.toThrow('disk dolu');
    await bekle();
    istekler[1].coz();
    await expect(b).resolves.toBeUndefined();
  });
});
