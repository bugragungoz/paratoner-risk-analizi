# Kullanım kılavuzu

[English](MANUAL.md) · [README](../README.md)

## İlk proje

1. Sol panelde Nk (yıldırımlı gün sayısı) ve ΔT (paratoner yayılım süresi) değerlerini girin. İkisi de
   zorunludur; girdi eksik ya da standart dışıysa program hesap yapmaz.
2. Haritanın sol üstündeki kutudan adres, yer adı ya da koordinatla sahayı bulun.
3. **İlk yapıyı çiz** düğmesi zemin kotunu ekler ve çizimi başlatır. Köşelere tıklayın, formda yüksekliği ve
   C1-C5 katsayılarını seçin.
4. **Paratoner ekle** ile haritada yere tıklayın, mast yüksekliğini girin. Korunan yapı yeşil, açıkta kalan
   bölüm kırmızı görünür.
5. **Ayrıntılı hesap** formülleri ve ara değerleri, **Rapor** Word ya da PDF belgesini verir.

Ctrl+K her komutu ve ayarı bulur; F1 klavye kısayollarını gösterir. Silinen öğe bildirimdeki "Geri al" ya da
Ctrl+Z ile geri gelir. Sık çizilen yapı türlerinin katsayıları Ayarlar › C profilleri bölümünde saklanır.

## Harita anahtarı

Anahtar girilmezse OpenStreetMap kullanılır. Google ya da Esri uydu görüntüsü için kendi anahtarınızı Ayarlar ›
Harita servisleri bölümüne girin; adım adım kılavuz oradadır. Ücret ve koşullar sağlayıcınındır.

## Hesap yöntemi

| Büyüklük | Bağıntı |
|---|---|
| Eşdeğer toplama alanı | Ae = L·W + 6H(L+W) + 9πH²; poligonda A + 3H·P + 9πH² |
| Yer yıldırım yoğunluğu | Ng = 0,04 · Td^1,25 (Td: yıldırımlı gün sayısı) |
| Beklenen sıklık | Nd = Ae · Ng · C1 · 10⁻⁶ |
| Kabul edilebilir sıklık | Nc = 5,5 · 10⁻³ / (C2 · C3 · C4 · C5) |
| Gerekli etkinlik | E = 1 − Nc / Nd |
| Koruma seviyesi | E > 0,98: I ve ek önlem · > 0,95: I · > 0,90: II · > 0,80: III · diğer: IV |
| Koruma yarıçapı | Rp üretici tablosundan (ΔT = 15/30/45/60 µs), satırlar arasında doğrusal ara değerle okunur. Çapraz kontrol: √(2rh − h² + ΔL(2r + ΔL)), r = 20/30/45/60 m |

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

## AutoCAD (DWG) ile çalışma

Program DWG okumaz; çizim DXF olarak alınır, paratonerler aynı DXF ile geri verilir. İki yönde de
AutoCAD'in **Paste to Original Coordinates** (`PASTEORIG`) komutu kullanılır; düz Ctrl+V koordinatları
kaydırır.

1. DWG'de aktarılacak kısım kopyalanır; birimi asıl DWG ile aynı yapılmış yeni bir çizime `PASTEORIG`
   ile yapıştırılır ve AutoCAD 2018 DXF olarak kaydedilir.
2. Program adına tıklanınca açılan menüde İçe ve dışa aktar › DXF altlık ekle ile açılır (birim metre alınır), ince ayarla uydu görüntüsüne
   oturtulur ve konumu kilitlenir. Yapılar ve paratonerler altlığın üstüne çizilir.
3. İçe ve dışa aktar › Paratonerleri altlık DXF'ine yaz: paratonerler PT_PARATONER katmanına eklenmiş bir kopya
   asıl dosyanın yanına kaydedilir; plandaki hiçbir şey değişmez.
4. Bu katman AutoCAD'de kopyalanır ve asıl DWG'ye `PASTEORIG` ile yapıştırılır.

## Keşif

Keşif kot seviyelerini ve paratoner noktalarını konum doğruluğuyla kaydeder. Keşfi KML olarak paylaşın ve
programda İçe ve dışa aktar › KML / KMZ içe aktar ile açın.

## Güncelleme

Program açılışta github.com'a yeni sürüm olup olmadığını sorar. Varsa durum çubuğunda yazar; Ayarlar ›
Hakkında bölümünden indirilir. **Kapat ve güncelle** programı kapatır, Windows kurulum izni ister ve yeni sürüm
açılır. Soru aynı yerden kapatılır.

## Gizlilik

Hesap açılmaz, telemetri yoktur. Projeler bilgisayarınızda, harita anahtarları Windows Kimlik Bilgileri
Yöneticisi'nde kalır. Program yalnızca seçilen harita sağlayıcısına ve güncelleme için github.com'a bağlanır.
Ayrıntı: [SECURITY.md](../SECURITY.md).
