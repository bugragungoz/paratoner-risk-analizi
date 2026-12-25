# Güvenlik

## Açık bildirme

Bir güvenlik açığı bulduysanız herkese açık sorun (issue) açmayın. GitHub'ın
[özel güvenlik bildirimi](https://github.com/bugragungoz/paratoner-risk-analizi/security/advisories/new)
sayfasını kullanın. Bildirimde açığın nasıl tekrarlanacağını ve etkisini yazın.

Yalnızca en son sürüm için düzeltme yayımlanır.

## Programın güvenlik modeli

- **API anahtarları.** Program hiçbir harita anahtarı içermez. Kullanıcının girdiği Google ve Esri
  anahtarları Windows Kimlik Bilgileri Yöneticisi'nde saklanır; proje dosyasına ya da ayarlara
  yazılmaz. Harita karoları ve arama istekleri Rust tarafında, sağlayıcının resmi uç noktasına
  yapılır; ön yüz bu isteklerde anahtarı görmez. Tek istisna Street View'dur: Google Maps Embed API
  anahtarı adreste istediği için, Street View paneli açıldığında anahtar o çerçevenin adresinde yer alır.
- **Ağ.** Program seçilen harita sağlayıcısına (Google, Esri, OpenStreetMap) ve açılışta bir kez, yeni
  sürüm olup olmadığını sormak için github.com'a bağlanır. Sorgu proje bilgisi taşımaz ve Ayarlar ›
  Hakkında bölümünden kapatılır. Telemetri ve kullanım istatistiği yoktur.
- **Güncelleme.** Yeni sürüm yalnızca kullanıcı isterse iner. Kurulum paketi yalnızca bu deponun GitHub
  yayınından alınır ve GitHub'ın bildirdiği SHA-256 özetiyle karşılaştırılır; özeti tutmayan dosya
  kurulmaz. Paket kod imzalı değildir.
- **Dosyalar.** Proje dosyaları (`.ptproj`) yerel diskte kalır. Açılan dosya çalıştırılmaz;
  doğrulanmış veri olarak okunur.
- **İçerik güvenlik politikası.** Ön yüz sıkı bir CSP ile çalışır; uzaktan betik yüklenmez.

---

# Security

Please report vulnerabilities through GitHub's
[private vulnerability reporting](https://github.com/bugragungoz/paratoner-risk-analizi/security/advisories/new),
not as a public issue. Only the latest release receives fixes.
