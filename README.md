<p align="center"><img src="docs/gorseller/afis-tr.png" alt="Paratoner Risk Analizi: paratoner koruması, haritada." width="720"></p>

# Paratoner Risk Analizi

[![CI](https://github.com/bugragungoz/paratoner-risk-analizi/actions/workflows/ci.yml/badge.svg)](https://github.com/bugragungoz/paratoner-risk-analizi/actions/workflows/ci.yml)
[![Lisans: GPL-3.0-or-later](https://img.shields.io/badge/lisans-GPL--3.0--or--later-3ddc84)](LICENSE)
![Platform: Windows ve Android](https://img.shields.io/badge/platform-Windows%2010%2F11%20%C2%B7%20Android-131110)

Aktif (ESE) paratonerli yıldırımdan korunma projesi hazırlayan elektrik mühendisleri için Windows
masaüstü uygulaması. Tesisi harita üzerinde çizersiniz; program NF C 17-102 esaslı risk analizini
yapar, her yapının gerekli koruma seviyesini bulur, paratonerlerin koruma yarıçapıyla yapının
tamamen korunup korunmadığını denetler ve Word ya da PDF raporu hazırlar. Arayüz ve rapor Türkçe
ya da İngilizcedir. Sahada Android uygulaması Keşif ile kot seviyeleri ve paratoner konumları
toplanır, programa KML olarak aktarılır.

[English](README.en.md) · [Değişiklikler](CHANGELOG.md) · [Güvenlik](SECURITY.md) · [Lisans ve bildirimler](NOTICE.md) · [İndir](https://github.com/bugragungoz/paratoner-risk-analizi/releases/latest)

![Ana ekran, koyu tema: örnek tesiste yapılar, paratonerler ve referans çemberleri](docs/gorseller/ana-ekran.jpg)

*Örnek tesis: 12 yapı ve 4 paratoner. Paratonerlerin çevresinde h = 2 m ve h = 5 m referans çemberleri, yapılarda koruma durumu, alt çubukta özet görünüyor.*

## Özellikler

- **Haritada çizim.** Yapılar poligon, paratonerler nokta olarak yerleştirilir; kot seviyeleri,
  çatıdaki paratonerler ve parsel sınırı tanımlanır.
- **Risk analizi.** Her yapı için gerekli koruma seviyesi hesaplanır. C1-C5 katsayıları yalnızca
  tablo değerlerinden seçilir; sık kullanılan yapı türleri için katsayı profilleri kaydedilir.
- **Koruma kontrolü.** Her yapının en uzak noktası paratonerin koruma yarıçapıyla karşılaştırılır;
  birden çok paratonerin birlikte koruması ayrıca hesaplanır. Sonuç haritada yeşil ve kırmızıyla
  görünür.
- **Hesap dökümü.** Her yapının hesabı formülü, yerine konan değerleri ve sonucuyla adım adım
  gösterilir; elle denetlenebilir.
- **Rapor.** Word ve PDF: girdi tabloları, yöntem ve varsayımlar, yapı bazlı değerlendirme, ölçekli
  harita şekli.
- **Harita.** Google ve Esri uydu görüntüsü kullanıcının kendi anahtarıyla, anahtar yoksa
  OpenStreetMap; yalnızca resmi servisler. Vaziyet planı DXF altlık olarak açılır; TUREF
  koordinatlıysa yerine oturur, değilse taşınıp döndürülerek uydu görüntüsüne oturtulur.
- **Dışa ve içe aktarma.** Google Earth (KML / KMZ); KML'den yapı ve paratoner alınır. Paratonerler
  altlık DXF'ine, çizimin kendi koordinatlarında yazılır ve AutoCAD'de asıl çizime yapıştırılır.
- **Saha uygulaması.** Android uygulaması Keşif sahada kot seviyelerini ve paratoner noktalarını
  konum doğruluğuyla kaydeder; keşif KML olarak paylaşılır ve programa aktarılır.

Girdi eksik ya da standart dışıysa program hesap yapmaz ve "hesaplanamadı" der.

| Yapı ve risk katsayıları | Paratoner |
|---|---|
| ![Yapıyı düzenle: boyutlar, C1-C5 katsayıları ve gerekli seviye](docs/gorseller/yapi-duzenle.jpg) | ![Paratoneri düzenle: kot, mast yüksekliği ve referans çemberleri](docs/gorseller/paratoner-duzenle.jpg) |

![Ayrıntılı hesap ve hesap dökümü](docs/gorseller/hesap-tablosu.jpg)

## Kurulum

### Windows

1. [Releases](https://github.com/bugragungoz/paratoner-risk-analizi/releases/latest) sayfasından `Paratoner-Risk-Analizi-<sürüm>-x64.msi` dosyasını indirin
   (Windows 10/11, 64 bit).
2. Çalıştırın. Kurulum paketi kod imzalı değildir; Windows SmartScreen sorarsa **Ek bilgi** >
   **Yine de çalıştır**.
3. 1.10 ya da sonrası kuruluysa üzerine kurun; projeler ve ayarlar korunur. 1.9 kuruluysa önce
   Windows Ayarlar > Uygulamalar'dan kaldırın.
4. Uydu görüntüsü için Ayarlar > Harita servisleri'ne kendi Google ya da Esri anahtarınızı girin.
   Anahtar yoksa OpenStreetMap kullanılır.

### Keşif (Android)

1. Aynı sayfadan `Kesif-<sürüm>-arm64.apk` dosyasını telefona indirin (Android 7 ve üstü, 64 bit).
2. Dosyayı açın. APK Google Play dışından kurulduğu için telefon bilinmeyen uygulamaları yükleme izni
   ister.

## Yöntem ve AutoCAD

<details>
<summary><b>Hesap yöntemi</b></summary>

| Büyüklük | Bağıntı |
|---|---|
| Eşdeğer toplama alanı | Ae = L·W + 6H(L+W) + 9πH²; poligonda A + 3H·P + 9πH² |
| Yer yıldırım yoğunluğu | Ng = 0,04 · Td^1,25 (Td: yıldırımlı gün sayısı) |
| Beklenen sıklık | Nd = Ae · Ng · C1 · 10⁻⁶ |
| Kabul edilebilir sıklık | Nc = 5,5 · 10⁻³ / (C2 · C3 · C4 · C5) |
| Gerekli etkinlik | E = 1 − Nc / Nd |
| Koruma seviyesi | E > 0,98: I ve ek önlem · > 0,95: I · > 0,90: II · > 0,80: III · diğer: IV |
| Koruma yarıçapı | Rp üretici tablosundan (ΔT = 15/30/45/60 µs), satırlar arasında doğrusal ara değerle okunur. Çapraz kontrol: √(2rh − h² + ΔL(2r + ΔL)), r = 20/30/45/60 m |

</details>

<details>
<summary><b>AutoCAD (DWG) ile çalışma</b></summary>

Program DWG okumaz; çizim DXF olarak alınır, paratonerler aynı DXF ile geri verilir. İki yönde de
AutoCAD'in **Paste to Original Coordinates** (`PASTEORIG`) komutu kullanılır; düz Ctrl+V koordinatları
kaydırır.

1. DWG'de aktarılacak kısım kopyalanır; birimi asıl DWG ile aynı yapılmış yeni bir çizime `PASTEORIG`
   ile yapıştırılır ve AutoCAD 2018 DXF olarak kaydedilir.
2. Programda Dosya › DXF altlık ekle ile açılır (birim metre alınır), ince ayarla uydu görüntüsüne
   oturtulur ve konumu kilitlenir. Yapılar ve paratonerler altlığın üstüne çizilir.
3. Dosya › Paratonerleri altlık DXF'ine yaz: paratonerler PT_PARATONER katmanına eklenmiş bir kopya
   asıl dosyanın yanına kaydedilir; plandaki hiçbir şey değişmez.
4. Bu katman AutoCAD'de kopyalanır ve asıl DWG'ye `PASTEORIG` ile yapıştırılır.

</details>

## Sınırlar ve varsayımlar

- **Yöntem.** Risk değerlendirmesi basitleştirilmiş yöntemdir (Nd, Nc, E). EN 62305-2'deki risk
  bileşenli yöntem kapsam dışıdır.
- **Standardın baskısı.** Koruma yarıçapı NF C 17-102'nin Eylül 2011 baskısına göredir.
  Basitleştirilmiş risk yöntemi o baskının metninde yer almaz; Ek A risk bileşenli bir yöntem verir
  ve Ng ≈ 0,1 · Td önerir. Programdaki Ng = 0,04 · Td^1,25 bağıntısı Td ≤ 39 için daha küçük Ng
  verir. Raporun sunulacağı kurumun istediği yöntem esas alınmalıdır.
- **Koruma yarıçapı.** Rp tablodan okunur; tablo değerleri tam metreye yuvarlanmıştır. Paratoner
  ucu, koruduğu yüzeyden en az 2 m, en çok 60 m yüksekte olmalıdır; aralık dışındaki paratoner o
  yapıyı korumuş sayılmaz.
- **Geometri.** Yapı düz çatılı prizma kabul edilir; anten, baca gibi çıkıntılar yapı yüksekliğine
  dahil edilmelidir. Kontrol plan düzlemindedir (GRS80 elipsoidi, yapının yerel Transverse
  Mercator düzlemi); paratoner ile yapı arasındaki daha yüksek engeller hesaba katılmaz.
- **Saha konumu.** Telefon konumu açık havada birkaç metre, bina içinde ve yanında daha büyük hata
  verebilir; her noktanın doğruluğu (±m) dosyada saklanır. Keşif'ten gelen paratoner yerleri
  haritada kontrol edilmelidir.
- **Kapsam dışı.** İniş iletkenleri, topraklama, ayırma mesafesi, eş potansiyel bağlama ve parafudr
  seçimi.

## Geliştirme

Node.js 22 gerekir. Masaüstü programı için ayrıca Rust 1.90 ya da üstü, Windows'ta WebView2; Keşif için
Android SDK ve NDK gerekir.

```bash
npm ci               # bağımlılıklar
npm run dev          # arayüz, tarayıcıda
npx tauri dev        # masaüstü programı, canlı
npx tauri build      # MSI kurulum paketi (Windows'ta)
npm run saha:dev     # Keşif arayüzü, tarayıcıda
npm run saha:apk     # Keşif APK'sı

npm run lint
npm run typecheck
npm test
cargo test --manifest-path src-tauri/Cargo.toml   # önce npm run build
```

Tarayıcıda yalnızca OpenStreetMap açılır; harita anahtarları, otomatik kayıt ve paratonerleri altlık
DXF'ine yazma masaüstü programında çalışır.

| Klasör | İçerik |
|---|---|
| `src/core` | Hesap çekirdeği: risk analizi, koruma yarıçapı, geometri, rapor içeriği, KML ve DXF. |
| `src/arayuz` | Masaüstü arayüzü: TypeScript, React, Leaflet. |
| `src/dil` | Türkçe ve İngilizce metinler. |
| `src-tauri` | Tauri kabuğu (Rust): dosyalar, harita karoları, anahtarlar. |
| `saha` | Android uygulaması Keşif. |
| `tests` | Birim testleri, bağımsız doğrulama ve önceki hesap motoruyla karşılaştırma. |

## Gizlilik

Hesap açılmaz, telemetri yoktur. Program yalnızca seçilen harita sağlayıcısına bağlanır; projeler
bilgisayarınızda, harita anahtarları Windows Kimlik Bilgileri Yöneticisi'nde kalır. Ayrıntı:
[SECURITY.md](SECURITY.md).

## Lisans ve yasal bildirim

Copyright (C) 2026 Buğra Güngöz. Program; fikri, tasarımı, hesap akışı, arayüzü ve kaynak koduyla
yazarının özgün çalışmasıdır ve [GNU Genel Kamu Lisansı sürüm 3 ya da sonrası](LICENSE) ile
yayımlanır.

- **Kullanım ve dağıtım.** Program ticari işler dahil serbestçe kullanılabilir, incelenebilir,
  değiştirilebilir ve dağıtılabilir. Dağıtılan kopyalarda telif ve yazar bildirimleri korunur.
  Değiştirilmiş sürümler aynı lisansla, kaynak koduyla ve özgün programdan farklı oldukları
  belirtilerek dağıtılır; program adı ve logosu bu sürümleri tanıtmak için kullanılamaz.
- **Garanti ve sorumluluk.** Program "olduğu gibi", hiçbir garanti verilmeden sunulur. Bir hesap
  yardımcısıdır; mühendislik hizmeti, proje onayı ya da uygunluk belgesi değildir. Sonuçlardan,
  rapordan ve bunlara dayanan kararlardan kullanıcı ve projeyi imzalayan mühendis sorumludur.
  Yazar, yürürlükteki hukukun izin verdiği en geniş ölçüde hiçbir sorumluluk kabul etmez.
- **Üçüncü taraflar.** Bağımsız bir projedir; AFNOR, paratoner üreticileri, Google, Esri,
  Autodesk ya da OpenStreetMap ile bağlantısı yoktur. NF C 17-102 metnini içermez. Harita servisleri kullanıcının
  kendi anahtarıyla ve sağlayıcının koşullarına göre kullanılır.

Programı kullanmak bu koşulları kabul etmek anlamına gelir. Tam metin: [NOTICE.md](NOTICE.md) ·
Bileşen lisansları: [docs/UCUNCU_TARAF_LISANSLARI.md](docs/UCUNCU_TARAF_LISANSLARI.md)

---

Opus 5.5 ile kodlandı, Fable 5.2 ile geliştirildi.
