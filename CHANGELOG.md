# Değişiklik günlüğü

Biçim [Keep a Changelog](https://keepachangelog.com/tr/1.1.0/) düzenindedir; sürümler
[anlamsal sürümleme](https://semver.org/lang/tr/) kullanır.

## [Yayımlanmadı]

Keşif'in sonraki sürümüyle gelecek; indirilebilen Keşif 1.0.0'dır.

### Düzeltildi

- Keşif: sayı alanına geçersiz bir şey yazılınca önceki değer saklanıyordu; şimdi alan boş sayılır.
- Keşif: dar telefonda "Telefona göre" yazısı düğmesinden taşıyordu.

## [1.12.0] - 2026-12-25

Yeni pencere, 33 renk teması ve program içinden güncelleme. Hesap yöntemi ve sonuçlar değişmedi.

### Eklendi

- **Program içinden güncelleme:** açılışta yeni sürüm sorulur, durum çubuğunda yazar. Ayarlar ›
  Hakkında bölümünden indirilir ve kurulur; inen dosyanın özeti denetlenir. Sorgu kapatılabilir.
- **Temalar:** 33 renk teması ve Windows'un açık/koyu ayarını izleme (Ayarlar › Görünüm).
- **Arayüz boyutu:** yüzde 90-150; Ctrl +, Ctrl - ve Ctrl 0.
- **Komut arama:** Ctrl+K her komutu ve ayarı adıyla ya da eş anlamlısıyla bulur.
- **Boş projede başlangıç kartı:** ilk yapıyı çizdirir ya da proje dosyası açar.
- **Pencere ayarları:** Windows'un başlık çubuğunu kullanma ve açılışta ekranı kaplama.

### Değişti

- **Başlık çubuğu** ile araç çubuğu birleşti. Dosya ve yardım komutları program adına tıklayınca açılan
  menüde; konum arama ve harita seçimi haritanın üstünde.
- **Ayarlar** tek pencerede yedi bölüm; Hakkında da orada. Değişiklikler hemen uygulanır.
- **Pencere:** program ekranı kaplayarak açılır. F11 tam ekrandan pencerenin önceki haline döner; Esc
  artık tam ekrandan çıkarmaz.
- **Silme** onay sormaz; bildirimdeki "Geri al" ya da Ctrl+Z geri getirir.
- **Formlar:** uzun formda Kaydet ve İptal hep görünür.
- **Açılış:** son proje geri yüklenince harita doğrudan sahayı gösterir; önceden Türkiye geneline
  açılıyordu.
- **Metinler:** arayüz ve rapordaki uzun tireler sadeleştirildi.
- **Belgeler:** README kısaldı; yöntem, sınırlar ve AutoCAD adımları docs/KILAVUZ.md dosyasında.

### Düzeltildi

- Çizim moduna geçince harita bazı stillerini kaybediyordu (kaynak yazısı büyüyordu).
- Komut satırından göreli yolla verilen proje dosyası açılmıyordu.
- h < 2 m uyarısında standardın adı "NFC 17-102" yazıyordu; "NF C 17-102" oldu.
- Sayı kutusuna geçersiz değer yazılınca (ör. "9x", "1.234,5") kutu kırmızı oluyor ama önceki sayı
  kullanılıyor ve kaydedilebiliyordu. Artık değer boş sayılır, form kaydedilmez.
- Paratonere elle aralık dışı enlem ya da boylam girilebiliyor, kaydedilen proje bir daha açılmıyordu.
- Proje dosyası açılırken 500 karakterden uzun metinler ve 50'den sonraki revizyonlar kesiliyordu.
- KML'de ya da çizimde art arda aynı köşe varsa yapı "kendini kesiyor" sayılıp hesaplanmıyordu.
- Yapı ve parsel çiziminde üçten az köşeyle Enter'a basınca çizim siliniyordu.
- Kot seviyesi ya da yapısı dosyada bulunmayan öğe, tek seçenek varken formdan düzeltilemiyordu.
- İngilizce arayüzde KML açıklamaları ve içe aktarma önizlemesi ondalık virgülle yazılıyordu.
- Yapıştırılan metindeki görünmez denetim karakterleri Word ve KML dosyasını bozuyordu. Word raporunda
  çok satırlı not tek satıra iniyordu.
- Paratoner silindikten sonra yeni paratonere kullanılan bir ad öneriliyordu.
- Çizimden vazgeçme sorusunda Esc aynı soruyu yeniden açıyordu; şimdi çizime döner.
- Form açıkken Ctrl+Z arkadaki projeyi geri alıyordu; form kaydedilince geri alınan değişiklik
  dönüyordu.
- Basılı tutulan Ctrl+S dosyayı art arda kaydediyordu.
- Aynı DXF altlığı yeniden seçilince haritada eski çizim kalıyordu.
- Konum aramasında yazı değiştirildikten sonra önceki aramanın sonuçları görünebiliyordu.
- Sayı kutuları, altlık adımları, çember yükseklikleri ve durum çubuğundaki Nk, arayüz dilinin
  ondalık ayracını kullanır (Türkçe virgül, İngilizce nokta).
- Bildirim, açık pencerenin İptal düğmesini örtebiliyordu; pencere açıkken üstte durur.
- Parsel çizilmişse "Projeye odakla" ve rapordaki harita şekli yalnızca parseli gösteriyordu; parselin
  dışında kalan yapı ya da paratoner şekilden düşebiliyordu.
- Word raporu LibreOffice'te açılınca altbilgideki sayfa numaraları yanındaki yazıdan büyüktü.
- Dar yan panelde paratonerlerin kısa adları bile ("P2") kesiliyordu.

### Güvenlik

- Geliştirme aracı Vite, geliştirme sunucusundaki açık (GHSA-p4f5-76q4-ffq7) nedeniyle 8.4.6'ya
  yükseltildi. Kurulan program bu sunucuyu içermez.

## [1.11.0] - 2026-11-24

AutoCAD ile çalışma: çizim DXF altlık olarak alınır, paratonerler aynı DXF ile geri verilir.

### Eklendi

- **Paratonerleri altlık DXF'ine yazma:** Dosya menüsü › Paratonerleri altlık DXF'ine yaz.
  Paratonerler (sembol, ad ve mast yazısı) altlık çiziminin kendi koordinatlarında PT_PARATONER
  katmanına eklenir; plandaki hiçbir şey silinmez ya da değişmez, çizimdeki eski paratonerler kendi
  katmanlarında kalır. Dosya asıl çizimin yanına "-paratoner" ekiyle kaydedilir; her yazma asıl altlık
  dosyasından başlar, aynı "-paratoner" dosyası yeniden seçilirse önceki çıktının yerini alır. AutoCAD'de
  bu katman kopyalanıp asıl DWG'ye Paste to Original Coordinates (PASTEORIG) ile yapıştırılınca
  paratonerler yerine oturur.
- **AutoCAD ile çalışma kılavuzu:** Yardım menüsünde; DWG'den DXF altlığa ve paratonerlerin DWG'ye
  geri verilmesi adım adım.
- **DXF altlık:** konum kilidi (oturtulduktan sonra ince ayar ve birim değiştirilemez) ve tek renk
  kipinde renk seçimi.

### Değişti

- **DXF altlık:** yerleştirme sadeleşti. Çizim haritanın o anki ortasına konur, ince ayarla taşınıp
  döndürülerek uydu görüntüsüne oturtulur ve konumu kilitlenir. "İki nokta ile hizala", "Ölçeği
  noktalardan bul" ve yerleşim seçimi kaldırıldı; TUREF / TM koordinatlı çizim yine kendiliğinden
  yerine oturur. Ölçek çizim biriminden gelir, elle değiştirilmez: 1:1 planı görüntüye uydurmak
  yapı ölçülerini bozar.
- **DXF altlık:** çizim birimi varsayılan olarak metre alınır; AutoCAD'in metrik şablonu dosyaya
  çoğu zaman "milimetre" yazar. Çizim metreyle akla yatmayan boyutta kalırsa (2 m'lik ya da 400
  km'lik saha) dosyanın birimi, santimetre ya da milimetre seçilir. Seçilen birim bildirilir ve
  panelden değiştirilebilir.

### Kaldırıldı

- **DXF dışa aktarma (TUREF / TM ya da yerel koordinatlı bütün proje):** yerini paratonerleri altlık
  DXF'ine yazma aldı. Projede saklanan yerel DXF başlangıç noktası artık okunmaz.

## [1.10.0] - 2026-11-24

Keşif 1.0.0 ilk kez bu sürümle yayımlanır.

### Eklendi

- **Google Earth (KML / KMZ):** dosya menüsünden dışa ve içe aktarma.
  - Dışa aktarılan KML'de yapılar sonuç renkleriyle, paratonerler, her yapıya ulaşan paratonerin
    gerçek Rp dairesi ve parsel sınırı ayrı klasörlerde yer alır; yükseklik, kot, katsayılar ve
    sonuçlar Google Earth balonunda okunur.
  - İçe aktarmada noktalar paratoner, poligonlar yapı ya da parsel sınırı olarak önerilir; tür, ad,
    yükseklik ve taban (kot ya da çatı) önizlemede düzeltilir, öğeler tek adımda (tek geri alma)
    eklenir. Mast yüksekliği girilmeden paratoner eklenmez; yüksekliği ya da katsayıları eksik yapı
    eklenir ama "hesaplanamadı" görünür. Kot ve yükseklik KML'in yükseklik değerinden alınmaz.
  - Saha uygulamaları için `pt_` önekli alanlarla şema (sürüm 1): yükseklik, kot, katsayılar, çatıdaki
    paratonerin yapısı ve konum doğruluğu taşınabilir.

- **AutoCAD DXF dışa aktarma:** dosya menüsünden. Koordinat sistemi olarak TUREF / TM (3° dilim,
  EPSG 5253-5259; vaziyet planlarıyla aynı, dilim proje konumundan önerilir) ya da yerel metrik
  sistem seçilir; yerel sistemin başlangıç noktası ilk çıktıda projeye kaydedilir, sonraki çıktılar
  üst üste gelir. Yapılar sonuca göre ayrı katmanlarda (YAPI_KORUNUYOR, YAPI_KORUNMUYOR,
  YAPI_ISTEGE_BAGLI, YAPI_HESAPLANAMADI), açıkta kalan alanlar, paratonerler, gerçek Rp daireleri
  (TUREF'te izdüşüm ölçek katsayısıyla), parsel sınırı, etiketler ve bilgi yazısı. Biçim AutoCAD R12
  (Türkçe Windows kod sayfası), birim metre, Z = 0.

- **DXF altlık:** dosya menüsünden bir DXF çizimi (ör. vaziyet planı) haritada ayrı bir katman
  olarak açılır; yalnızca görseldir, hesaba ve rapordaki harita şekline girmez.
  - TUREF / TM koordinatlı çizim kendiliğinden yerine oturur (dilim, çizimi projeye en yakın yere
    koyandır); koordinatsız çizim iki nokta ile hizalanır: çizimde ve haritada ikişer nokta seçilir
    (çizim köşelerine, yapı köşelerine ve paratonerlere yakalanır), ölçek çizim biriminden gelir ve
    noktalardan bulunan ölçekle farkı bildirilir. Ardından metre ve derece adımlarıyla ince ayar.
  - Katmanlar ayrı ayrı gizlenir; opaklık, katman renkleri ya da tek renk; çizim birimi seçilebilir.
  - Okunanlar: LINE, LWPOLYLINE/POLYLINE (yaylı), CIRCLE, ARC, ELLIPSE, SPLINE, SOLID/3DFACE,
    LEADER, iç içe bloklar ve ölçüler; aynalanmış öğeler doğru yöne çevrilir. Yazılar ve taramalar
    gösterilmez. AutoCAD R12–2018 ASCII DXF; eski sürümlerde kod sayfası ($DWGCODEPAGE) okunur.
  - Projede çizimin kendisi değil yolu ve hizalaması saklanır (AutoCAD dış başvurusu gibi); proje
    açılınca çizim yolundan yeniden okunur, bulunamazsa yeniden seçilir.

- **İngilizce:** arayüz Türkçe ya da İngilizce kullanılabilir (Ayarlar › Uygulama). Menüler,
  pencereler, hesap ve doğrulama mesajları, dosya hataları ve harita servisi mesajları seçilen dilde
  gösterilir; ilk açılışta Windows'un dili Türkçe değilse İngilizce başlar.
  - Word ve PDF raporunun dili rapor penceresinde ayrıca seçilir; CSV hesap tablosu, KML ve DXF
    çıktıları arayüz dilinde yazılır (İngilizcede ondalık nokta, CSV'de virgül ayraç). Hesap ve
    sonuçlar iki dilde de aynıdır; projede girilen adlar ve notlar çevrilmez.
  - İngilizce terimler NF C 17-102'nin İngilizce baskısını izler (ESE air terminal, protection
    level, protection radius Rp, ΔT ESE efficiency).

- **Keşif (Android saha uygulaması):** saha keşfi için telefon uygulaması (`saha/` klasörü). Hesap
  yapmaz; keşifte kot seviyelerini (zeminden yükseklik) ve paratoner noktalarını tutar.
  - Konum tek dokunuşla arka planda alınır (pencere açılmaz, başka ekrana geçince de sürer) ve
    doğruluğuyla (±m) kaydedilir. Hızlı kipte ilk yeterli okumada (±15 m), hassas kipte birkaç
    saniyelik ortalamayla. "Paratoner ekle" konumu da hemen alabilir. İnternet varsa konum ağ
    desteğiyle daha hızlı bulunur, yoksa yalnızca GPS kullanılır.
  - Koordinat Google Haritalar'dan kopyalanıp yapıştırılabilir; nokta Google Haritalar'da açılıp
    kontrol edilebilir. Her noktaya düşünülen mast yüksekliği ve not girilir.
  - Keşif KML olarak paylaşılır (WhatsApp, e-posta, Drive) ya da telefona kaydedilir; dosya adı
    ASCII'dir ("Kesif-22-11-2026.kml"). Masaüstünde "KML / KMZ içe aktar" ile açılır.
  - İlk açılışta dil ve konum izni; Ayarlar'da dil, tema, konum alma kipi, yeni nokta ad ön eki ve
    varsayılan mast yüksekliği. Keşif verisi yalnızca telefonda tutulur. Türkçe ve İngilizce.
- **KML içe aktarma:** saha dosyasındaki bütün kot seviyeleri (üzerinde paratoner olmayanlar da)
  projeye eklenir; saha notu önizlemede görünür.

### Değişti

- **Kurulum:** Windows kurulum paketi MSI oldu (önceden NSIS kurulum dosyası). Program bilgisayarın
  bütün kullanıcıları için kurulur; sonraki sürümler eskisinin üzerine kurulur. 1.9 kuruluysa önce
  Windows Ayarlar › Uygulamalar'dan kaldırılmalıdır; projeler, ayarlar ve harita anahtarları
  silinmez, `.ptproj` dosyalarının programla açılması kurulumda düzeltilir.

### Düzeltildi

- **Hesap:** mesafe, alan ve kapsama elipsoit (GRS80) üzerinde, yapının yerel Transverse Mercator
  düzleminde hesaplanıyor. Önceden Dünya küre kabul ediliyordu: doğu-batı yönündeki mesafeler
  %0,26'ya kadar kısa (60 m'de yaklaşık 15 cm, güvensiz yönde), kuzey-güney yönündekiler %0,2'ye
  kadar uzun ölçülüyordu. Sonuçlar santimetre düzeyinde değişir; 300 rastgele sahadaki 913 yapıdan
  yalnızca birinin sonucu değişti. Haritadaki mesafe ölçümü de aynı modeli kullanır.
- **Hesap:** bir paratoner yapının bütün köşelerini kapsıyorsa yapı "koruma yeterli" sayılır.
  Koruma dairesi kapsama hesabında 128 kenarlı iç teğet çokgenle temsil edildiği için, en uzak
  köşesi dairenin birkaç santim içinde kalan bir yapı "kısmi koruma (%99,9)" görünebiliyordu;
  hesap tablosunda aynı yapının paratoner satırı ise "yeterli" diyordu.

## [1.9.1] - 2026-11-15

### Düzeltildi

- Rapor penceresinde rapor numarası ya da tesis adresi, üst çubukta proje adı yazılırken program
  takılmıyor. Hesaba girmeyen bu alanlar değiştiğinde bütün proje yeniden hesaplanıyor ve
  paratoner katmanı baştan çiziliyordu; 12 yapılı bir projede tuş başına yaklaşık 0,9 saniye
  sürüyordu.

## [1.9.0] - 2026-11-15

İlk açık sürüm.

- **Çizim:** yapılar, paratonerler, kot seviyeleri ve parsel sınırı harita üzerinde tanımlanır;
  projeler `.ptproj` dosyasında saklanır.
- **Risk analizi:** her yapı için gerekli koruma seviyesi; C1-C5 katsayıları tablo değerlerinden
  seçilir, sık kullanılan yapı türleri için C profilleri kaydedilir.
- **Koruma kontrolü:** paratoner başına ve birlikte koruma; sonuç haritada ve durum çubuğunda
  görünür.
- **Hesap dökümü:** Ae, Ng, Nd, C, Nc ve E adımlarının formülü, yerine konan değerler ve sonuç.
- **Rapor:** Word ve PDF; firma logosu, hazırlayan mühendis bilgisi ve imza kapakta yer alır.
  Kaynakça koruma yarıçapını NF C 17-102'nin Eylül 2011 baskısına, risk değerlendirmesini
  basitleştirilmiş yönteme ayrı ayrı bağlar.
- **Harita:** Google ve Esri uydu görüntüsü kullanıcının kendi anahtarıyla, anahtarsız
  OpenStreetMap; yalnızca resmi servisler.
- **Kullanım koşulları:** program ilk açılışta koşulları ve sorumluluk reddini gösterir, onay
  ister; tam metin Yardım › Hakkında penceresinde ve `NOTICE.md` dosyasındadır.
