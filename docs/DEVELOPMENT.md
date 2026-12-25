# Geliştirme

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

## Güncellemeyi denemek

Hata ayıklama derlemesi `PARATONER_GUNCELLEME_DENEME=http://127.0.0.1:4190` ortam değişkeniyle GitHub yerine yerel
sunucuya sorar: `/latest` GitHub'ın son sürüm yanıtını, `/ham/v<sürüm>/CHANGELOG.md` yenilikleri,
`/dosya/v<sürüm>/<paket adı>` kurulum paketini verir. Yayın derlemesi bu değişkeni okumaz.

Yayında paketin adı `Paratoner-Risk-Analizi-<sürüm>-x64.msi`, etiketi `v<sürüm>` olmalı ve yayın "latest"
işaretlenmelidir; program başka adı kabul etmez. Sürüm notu pencereye CHANGELOG'un `## [<sürüm>] - tarih`
başlığından gelir.

## Sürüm yayınlamak

Sürüm numarası `package.json`, `package-lock.json`, `src-tauri/Cargo.toml` ve `src-tauri/Cargo.lock`
dosyalarında aynı olmalı, CHANGELOG'da `## [<sürüm>] - tarih` başlığı bulunmalıdır. `main`'e `v<sürüm>`
etiketi gönderilince `.github/workflows/surum.yml` MSI'yı derler, Windows'ta yayındaki sürümün üzerine kurup
açar, geçerse yayınlar. Keşif APK'sı önceki yayından aynen taşınır; yeni APK elle imzalanıp eklenir.

## Temalar

Renkler `src/arayuz/stil/temalar.css` dosyasındadır; renk adları değişmez. Listesi ve küçük resim renkleri
`src/arayuz/durum/temalar.ts` dosyasında, ikisinin eşitliğini `tests/temalar.test.js` denetler.
