> [!WARNING]
> Bu sayfa henüz yayımlanmamış sürümü anlatır. Yeni pencere ve program içinden güncelleme Windows'ta
> denenmedi. İndirilebilen son sürüm 1.11.0'dır; hesabı aynıdır, arayüzü eskidir.

<p align="center"><img src="src-tauri/icons/icon.png" width="96" alt="Paratoner Risk Analizi logosu"></p>
<h1 align="center">Paratoner Risk Analizi</h1>
<p align="center"><b>Aktif (ESE) paratonerli yıldırımdan korunma projesini harita üzerinde hesaplar ve raporlar.</b></p>
<p align="center"><b>Türkçe</b> | <a href="README.en.md">English</a></p>
<p align="center"><a href="https://github.com/bugragungoz/paratoner-risk-analizi/releases/latest"><b>İndir</b></a> · <a href="docs/KILAVUZ.md">Kullanım kılavuzu</a> · <a href="CHANGELOG.md">Değişiklikler</a></p>

![Ana ekran (1.11.0): bir kümes tesisinde 12 yapı, 4 paratoner ve koruma çemberleri](docs/gorseller/ana-ekran.jpg)

Tesisi haritada çizersiniz; program NF C 17-102 esaslı risk analiziyle her yapının koruma seviyesini bulur
ve paratonerlerin yapıyı tamamen koruyup korumadığını denetler. Windows'ta çalışır, hesap için internet
gerekmez; harita için gerekir. Bir hesap yardımcısıdır, sonuçları projeyi imzalayan mühendis doğrular.

## Özellikler

- **Haritada çizim:** yapılar poligon, paratonerler nokta olarak yerleştirilir; kot seviyeleri ve parsel sınırı tanımlanır.
- **Risk analizi:** C1-C5 katsayıları tablo değerlerinden seçilir, gerekli koruma seviyesi hesaplanır.
- **Koruma kontrolü:** açıkta kalan bölüm haritada kırmızı görünür; paratonerlerin birlikte koruması da hesaplanır.
- **Hesap dökümü:** her adım formülü, değerleri ve sonucuyla gösterilir; elle denetlenebilir.
- **Rapor:** Word ve PDF, Türkçe ya da İngilizce; girdi tabloları, yöntem ve ölçekli harita şekli.
- **Uydu görüntüsü:** kendi Google ya da Esri anahtarınızla; anahtar yoksa OpenStreetMap.
- **AutoCAD:** vaziyet planı DXF altlık olarak açılır, paratonerler aynı koordinatlarla DXF'e geri yazılır.
- **Google Earth:** yapılar ve paratonerler KML / KMZ olarak alınır ve verilir.
- **Keşif:** Android uygulaması sahada kot seviyelerini ve paratoner noktalarını toplar.

![Açıkta kalan dört yapı kırmızı; yeni bir paratoner eklenince hepsi yeşile döner ve hesap dökümü açılır](docs/demo-air-terminal.gif)

| Yapı ve risk katsayıları | Ayrıntılı hesap |
|---|---|
| ![Yapıyı düzenleme penceresi: yükseklik, kot ve C1-C5 katsayıları](docs/screenshot-structure.png) | ![Ayrıntılı hesap: formüller, yerine konan değerler ve paratonerlere uzaklıklar](docs/screenshot-calculation.png) |

## Kurulum

1. [Son sürümden](https://github.com/bugragungoz/paratoner-risk-analizi/releases/latest) `Paratoner-Risk-Analizi-<sürüm>-x64.msi` dosyasını indirin (Windows 10/11, 64 bit).
2. Çalıştırın. Paket kod imzalı değildir; SmartScreen sorarsa **Ek bilgi**, sonra **Yine de çalıştır**.
3. 1.10 ya da sonrası kuruluysa üzerine kurulur, projeler ve ayarlar kalır. 1.9 kuruluysa önce kaldırın.
4. Keşif için aynı sayfadan `Kesif-<sürüm>-arm64.apk` dosyasını telefonda açın (Android 7 ve üstü) ve
   bilinmeyen uygulama iznini verin.

## Nasıl yapıldı

Tauri, Rust, React, TypeScript ve Leaflet ile yazıldı. Koruma yarıçapı NF C 17-102'nin (Eylül 2011)
bağıntılarıyla ve üretici tablolarıyla karşılaştırıldı; yöntemin sınırları [kılavuzda](docs/KILAVUZ.md#sınırlar-ve-varsayımlar)
yazar. Fikir, hesap akışı ve tasarım Buğra Güngöz'ün; kod yapay zekâyla yazıldı: Opus 5.5 ile
kodlandı, Fable 5.2 ile geliştirildi. Harita verisi için OpenStreetMap'e katkıda bulunanlara,
[açık kaynak bileşenlerin](docs/UCUNCU_TARAF_LISANSLARI.md) yazarlarına teşekkürler.

## Lisans

[GPL-3.0-or-later](LICENSE), Copyright (C) 2026 Buğra Güngöz; ek koşullar ve sorumluluk reddi [NOTICE.md](NOTICE.md) dosyasında.
