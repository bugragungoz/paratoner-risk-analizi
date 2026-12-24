//! Program içinden güncelleme: GitHub'daki son sürüm sorulur, kurulum paketi indirilir, SHA-256
//! özeti GitHub'ın verdiğiyle karşılaştırılır ve program kapandıktan sonra Windows Installer ile
//! kurulur. İstekte kimlik, bilgisayar adı ya da sayaç yoktur; User-Agent yalnızca programın adıdır.
//!
//! SHA-256 bozuk ya da yarım dosyayı yakalar. GitHub hesabının ele geçirilmesine karşı korumaz.

use crate::dil::{ingilizce, m};
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::{
    fmt,
    io::{Read, Write},
    path::{Path, PathBuf},
    process::{Command, Stdio},
    sync::{
        atomic::{AtomicBool, AtomicU64, Ordering},
        Mutex,
    },
    time::Duration,
};
use tauri::{Emitter, Manager};

const DEPO: &str = "bugragungoz/paratoner-risk-analizi";
const KULLANICI_AJANI: &str = "Paratoner-Risk-Analizi";
const EN_BUYUK_PAKET: u64 = 300 << 20;
const EN_BUYUK_METIN: usize = 4 << 20;
/// Bu kadar süre hiç veri gelmezse indirme bırakılır.
const VERI_BEKLEME: Duration = Duration::from_secs(30);

/// Kurulumu bitiren geçici kopyanın ve ondan sonra açılan programın argümanları.
const KUR: &str = "--guncelleme-kur";
const SONUC: &str = "--guncelleme-sonucu";

#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Debug)]
struct Surum([u32; 3]);

impl Surum {
    /// "1.11.0" ya da "v1.11.0"; deneme sürümleri ve başka biçimler None.
    fn coz(metin: &str) -> Option<Self> {
        let metin = metin.trim();
        let mut p = metin.strip_prefix('v').unwrap_or(metin).split('.').map(|s| s.parse().ok());
        let s = Surum([p.next()??, p.next()??, p.next()??]);
        p.next().is_none().then_some(s)
    }

    fn bu_program() -> Self {
        Self::coz(env!("CARGO_PKG_VERSION")).unwrap_or(Surum([0; 3]))
    }
}

impl fmt::Display for Surum {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}.{}.{}", self.0[0], self.0[1], self.0[2])
    }
}

/// Soruların gittiği adresler. Yalnızca hata ayıklama derlemesinde yerel bir sunucuyla denenebilir.
struct Adresler {
    son_surum: String,
    /// Sürüm dosyaları yalnızca bu adresin altından kabul edilir.
    dosyalar: String,
    ham: String,
    yalniz_https: bool,
}

impl Adresler {
    fn al() -> Self {
        #[cfg(debug_assertions)]
        if let Ok(kok) = std::env::var("PARATONER_GUNCELLEME_DENEME") {
            return Adresler { son_surum: format!("{kok}/latest"), dosyalar: format!("{kok}/dosya/"), ham: format!("{kok}/ham/"), yalniz_https: false };
        }
        Self::github()
    }

    fn github() -> Self {
        Adresler {
            son_surum: format!("https://api.github.com/repos/{DEPO}/releases/latest"),
            dosyalar: format!("https://github.com/{DEPO}/releases/download/"),
            ham: format!("https://raw.githubusercontent.com/{DEPO}/"),
            yalniz_https: true,
        }
    }
}

#[derive(Clone, PartialEq, Debug)]
struct Paket {
    ad: String,
    adres: String,
    boyut: u64,
    sha256: String,
}

#[derive(Clone, PartialEq, Debug)]
struct Yayin {
    surum: Surum,
    tarih: String,
    aciklama: String,
    /// Bu sürümün MSI paketi; adı, adresi ya da özeti beklendiği gibi değilse yok sayılır.
    paket: Option<Paket>,
}

fn yayin_coz(json: &str, dosyalar: &str) -> Option<Yayin> {
    let v: serde_json::Value = serde_json::from_str(json).ok()?;
    let etiket = v["tag_name"].as_str()?;
    let surum = Surum::coz(etiket)?;
    let ad = format!("Paratoner-Risk-Analizi-{surum}-x64.msi");
    let paket = v["assets"].as_array().into_iter().flatten().find_map(|a| {
        let adres = a["browser_download_url"].as_str()?;
        let sha256 = a["digest"].as_str()?.strip_prefix("sha256:")?.to_ascii_lowercase();
        let boyut = a["size"].as_u64()?;
        let uygun = a["name"].as_str()? == ad
            && adres == format!("{dosyalar}{etiket}/{ad}")
            && sha256.len() == 64
            && sha256.bytes().all(|b| b.is_ascii_hexdigit())
            && (1..=EN_BUYUK_PAKET).contains(&boyut);
        uygun.then(|| Paket { ad: ad.clone(), adres: adres.into(), boyut, sha256 })
    });
    Some(Yayin {
        surum,
        tarih: v["published_at"].as_str().unwrap_or_default().chars().take(10).collect(),
        aciklama: duz_metin(v["body"].as_str().unwrap_or_default()),
        paket,
    })
}

/// Markdown'ı düz satırlara indirir: işaretler kalkar, sarılmış paragraf tek satır olur.
fn duz_metin(md: &str) -> String {
    let mut satirlar: Vec<String> = Vec::new();
    let mut acik = false;
    for s in md.lines() {
        let bas = s.trim_start();
        let madde = bas.strip_prefix("- ").or_else(|| bas.strip_prefix("* "));
        let baslik = s.starts_with('#');
        let metin = madde.unwrap_or(s).trim_start_matches('#').trim().replace("**", "").replace('`', "");
        if metin.is_empty() {
            acik = false;
        } else if madde.is_some() || baslik || !acik {
            satirlar.push(if madde.is_some() { format!("• {metin}") } else { metin });
            acik = !baslik;
        } else if let Some(son) = satirlar.last_mut() {
            son.push(' ');
            son.push_str(&metin);
        }
    }
    satirlar.join("\n")
}

/// CHANGELOG'un `eski` sürümden sonraki, `yeni` dahil bölümleri.
fn yenilikler(gunluk: &str, eski: Surum, yeni: Surum) -> String {
    let mut metin = String::new();
    let mut icinde = false;
    for s in gunluk.lines() {
        if let Some(b) = s.strip_prefix("## ") {
            let surum = b.trim_start_matches('[').split([']', ' ']).next().and_then(Surum::coz);
            icinde = surum.is_some_and(|v| v > eski && v <= yeni);
            // En yeni sürümün adı pencerede zaten yazar.
            if let Some(v) = surum.filter(|v| icinde && *v != yeni) {
                metin.push_str(&format!("\n# {v}\n"));
            }
        } else if icinde {
            metin.push_str(s);
            metin.push('\n');
        }
    }
    duz_metin(&metin)
}

fn sha256(yol: &Path) -> std::io::Result<String> {
    let mut d = std::fs::File::open(yol)?;
    let mut h = Sha256::new();
    let mut tampon = vec![0; 1 << 16];
    loop {
        let n = d.read(&mut tampon)?;
        if n == 0 {
            return Ok(h.finalize().iter().map(|b| format!("{b:02x}")).collect());
        }
        h.update(&tampon[..n]);
    }
}

// ---------------------------------------------------------------- Ağ

fn istemci(a: &Adresler) -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .user_agent(KULLANICI_AJANI)
        .https_only(a.yalniz_https)
        .redirect(reqwest::redirect::Policy::limited(5))
        .connect_timeout(Duration::from_secs(15))
        .read_timeout(VERI_BEKLEME)
        .build()
        .map_err(ag_hatasi)
}

/// Hata, kodu değil ne yapılacağını söyler.
fn ag_hatasi(e: reqwest::Error) -> String {
    log::info!("Güncelleme isteği: {e:?}");
    if e.is_timeout() {
        return m("GitHub yanıt vermedi. Biraz sonra yeniden deneyin.", "GitHub did not answer. Try again in a while.").into();
    }
    match e.status().map(|s| s.as_u16()) {
        Some(403 | 429) => m(
            "GitHub bu ağdan çok fazla soru aldı. Bir saat sonra yeniden deneyin.",
            "GitHub has had many questions from this network. Try again in an hour.",
        ),
        Some(_) => m("GitHub isteği geri çevirdi. Biraz sonra yeniden deneyin.", "GitHub refused the request. Try again in a while."),
        None => m("github.com'a ulaşılamıyor. İnternet bağlantınızı kontrol edin.", "github.com cannot be reached. Check your internet connection."),
    }
    .into()
}

fn okunamadi() -> String {
    m("GitHub'ın yanıtı okunamadı. Biraz sonra yeniden deneyin.", "GitHub's answer could not be read. Try again in a while.").into()
}

async fn metin_al(i: &reqwest::Client, adres: &str) -> Result<String, String> {
    let mut y = i.get(adres).send().await.and_then(|y| y.error_for_status()).map_err(ag_hatasi)?;
    let mut veri = Vec::new();
    while let Some(p) = y.chunk().await.map_err(ag_hatasi)? {
        veri.extend_from_slice(&p);
        if veri.len() > EN_BUYUK_METIN {
            return Err(okunamadi());
        }
    }
    String::from_utf8(veri).map_err(|_| okunamadi())
}

/// Paketi `.part` adıyla indirir, özetini karşılaştırır ve asıl adını verir. İptal edilirse None.
async fn paketi_indir(i: &reqwest::Client, p: &Paket, klasor: &Path, iptal: &AtomicBool, ilerleme: impl Fn(u64)) -> Result<Option<PathBuf>, String> {
    let dosya = klasor.join(&p.ad);
    if sha256(&dosya).is_ok_and(|s| s == p.sha256) {
        return Ok(Some(dosya));
    }
    let yazilamadi = |e: std::io::Error| {
        if ingilizce() {
            format!("The file could not be written to {} ({e}). Check the free disk space.", klasor.display())
        } else {
            format!("Dosya {} klasörüne yazılamadı ({e}). Diskteki boş yeri kontrol edin.", klasor.display())
        }
    };
    let bozuk = || {
        m(
            "İnen dosya GitHub'daki özetle uyuşmuyor, kullanılmadı. Yeniden deneyin.",
            "The downloaded file does not match the checksum on GitHub, so it was not used. Try again.",
        )
        .to_string()
    };
    std::fs::create_dir_all(klasor).map_err(yazilamadi)?;
    let parca = klasor.join(format!("{}.part", p.ad));
    let sonuc = async {
        let mut y = i.get(&p.adres).send().await.and_then(|y| y.error_for_status()).map_err(ag_hatasi)?;
        let mut d = std::fs::File::create(&parca).map_err(yazilamadi)?;
        let mut toplam = 0;
        while let Some(v) = y.chunk().await.map_err(ag_hatasi)? {
            if iptal.load(Ordering::Relaxed) {
                return Ok(false);
            }
            toplam += v.len() as u64;
            if toplam > p.boyut {
                return Err(bozuk());
            }
            d.write_all(&v).map_err(yazilamadi)?;
            ilerleme(toplam);
        }
        d.sync_all().map_err(yazilamadi)?;
        drop(d);
        if sha256(&parca).map_err(yazilamadi)? != p.sha256 {
            return Err(bozuk());
        }
        std::fs::rename(&parca, &dosya).map_err(yazilamadi)?;
        Ok(true)
    }
    .await;
    if !matches!(sonuc, Ok(true)) {
        let _ = std::fs::remove_file(&parca);
    }
    sonuc.map(|tamam| tamam.then_some(dosya))
}

// ---------------------------------------------------------------- Komutlar

pub struct GuncellemeDurumu {
    yayin: Mutex<Option<Yayin>>,
    iptal: AtomicBool,
    /// Bir önceki güncellemenin sonucu; arayüz bir kez alır.
    sonuc: Mutex<Option<String>>,
}

impl GuncellemeDurumu {
    pub fn yeni() -> Self {
        let sonuc = std::env::args().skip_while(|a| a != SONUC).nth(1);
        GuncellemeDurumu { yayin: Mutex::new(None), iptal: AtomicBool::new(false), sonuc: Mutex::new(sonuc) }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct YeniSurum {
    surum: String,
    tarih: String,
    yenilikler: String,
    boyut: Option<u64>,
}

fn klasor(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    app.path().app_local_data_dir().map(|k| k.join("guncelleme")).map_err(|e| e.to_string())
}

/// Son sürümü sorar; bu programdan yeniyse bilgilerini, değilse None döner.
#[tauri::command]
pub async fn guncelleme_sor(durum: tauri::State<'_, GuncellemeDurumu>) -> Result<Option<YeniSurum>, String> {
    let a = Adresler::al();
    let i = istemci(&a)?;
    let mut y = yayin_coz(&metin_al(&i, &a.son_surum).await?, &a.dosyalar).ok_or_else(okunamadi)?;
    let bu = Surum::bu_program();
    if y.surum <= bu {
        return Ok(None);
    }
    if let Ok(gunluk) = metin_al(&i, &format!("{}v{}/CHANGELOG.md", a.ham, y.surum)).await {
        let n = yenilikler(&gunluk, bu, y.surum);
        if !n.is_empty() {
            y.aciklama = n;
        }
    }
    let yeni = YeniSurum {
        surum: y.surum.to_string(),
        tarih: y.tarih.clone(),
        yenilikler: y.aciklama.clone(),
        // Kurulum paketi yalnızca Windows içindir; başka sistemde arayüz sürüm sayfasını açar.
        boyut: y.paket.as_ref().filter(|_| cfg!(any(windows, debug_assertions))).map(|p| p.boyut),
    };
    *durum.yayin.lock().unwrap_or_else(|e| e.into_inner()) = Some(y);
    Ok(Some(yeni))
}

fn paket(durum: &GuncellemeDurumu) -> Result<Paket, String> {
    let y = durum.yayin.lock().unwrap_or_else(|e| e.into_inner());
    y.as_ref()
        .and_then(|y| y.paket.clone())
        .ok_or_else(|| m("Bu sürümün kurulum paketi bulunamadı.", "This version has no installer.").into())
}

/// İndirir ve özetini denetler; ilerlemeyi "guncelleme-ilerleme" olayıyla (bayt) bildirir.
/// İptal edilirse false döner.
#[tauri::command]
pub async fn guncelleme_indir(app: tauri::AppHandle, durum: tauri::State<'_, GuncellemeDurumu>) -> Result<bool, String> {
    let p = paket(&durum)?;
    durum.iptal.store(false, Ordering::Relaxed);
    let son = AtomicU64::new(0);
    let bildir = |n: u64| {
        // Her parçada değil, 100 KB'de bir.
        if n >= son.load(Ordering::Relaxed) + 100_000 || n == p.boyut {
            son.store(n, Ordering::Relaxed);
            let _ = app.emit("guncelleme-ilerleme", n);
        }
    };
    let i = istemci(&Adresler::al())?;
    Ok(paketi_indir(&i, &p, &klasor(&app)?, &durum.iptal, bildir).await?.is_some())
}

#[tauri::command]
pub fn guncelleme_iptal(durum: tauri::State<'_, GuncellemeDurumu>) {
    durum.iptal.store(true, Ordering::Relaxed);
}

#[tauri::command]
pub fn guncelleme_sonucu(durum: tauri::State<'_, GuncellemeDurumu>) -> Option<String> {
    durum.sonuc.lock().unwrap_or_else(|e| e.into_inner()).take()
}

/// Kurulumu bitirecek kopyayı başlatır; ardından arayüz programı kapatır. Kopya, programın
/// kapandığını giriş borusunun kapanmasından anlar.
#[tauri::command]
pub fn guncelleme_kur(app: tauri::AppHandle, durum: tauri::State<'_, GuncellemeDurumu>) -> Result<(), String> {
    let p = paket(&durum)?;
    let klasor = klasor(&app)?;
    let msi = klasor.join(&p.ad);
    // İndirme ile kurma arasında dosya değişmiş olabilir.
    if !sha256(&msi).is_ok_and(|s| s == p.sha256) {
        return Err(m("İnen dosya bulunamadı ya da değişmiş. Yeniden indirin.", "The downloaded file is missing or has changed. Download it again.").into());
    }
    let baslat = || -> std::io::Result<()> {
        let exe = std::env::current_exe()?;
        let kopya = klasor.join(if cfg!(windows) { "guncelleyici.exe" } else { "guncelleyici" });
        std::fs::copy(&exe, &kopya)?;
        let mut c = Command::new(&kopya).arg(KUR).arg(&msi).arg(&exe).stdin(Stdio::piped()).spawn()?;
        // Boru program kapanana kadar açık kalır.
        std::mem::forget(c.stdin.take());
        Ok(())
    };
    baslat().map_err(|e| if ingilizce() { format!("The update could not be started ({e}).") } else { format!("Güncelleme başlatılamadı ({e}).") })
}

/// Önceki güncellemenin dosyalarını siler. Yeni açılan program, kendisini açan kopyadan önce buraya
/// gelebilir; silinemeyen dosya bir sonraki açılışa kalır.
pub fn temizle(app: &tauri::AppHandle) {
    if let Ok(k) = klasor(app) {
        let _ = std::fs::remove_dir_all(k);
    }
}

// ---------------------------------------------------------------- Kurulumu bitiren kopya

/// Program `--guncelleme-kur <msi> <exe>` ile başlatıldıysa kurar, programı yeniden açar ve true
/// döner; pencere açılmaz.
pub fn kurucu_mu() -> bool {
    let a: Vec<_> = std::env::args_os().collect();
    let [_, bayrak, msi, exe] = a.as_slice() else { return false };
    if bayrak != KUR {
        return false;
    }
    // Programın kapanması: borunun öbür ucu kapanır.
    let _ = std::io::stdin().read_to_end(&mut Vec::new());
    std::thread::sleep(Duration::from_millis(500));
    let sonuc = kurulum_sonucu(Command::new(msiexec()).arg("/i").arg(msi).args(["/passive", "/norestart"]).status().ok().and_then(|s| s.code()));
    if let Err(e) = Command::new(exe).args([SONUC, &sonuc]).spawn() {
        eprintln!("Program yeniden açılamadı: {e}");
    }
    true
}

fn msiexec() -> PathBuf {
    if cfg!(windows) {
        std::env::var_os("SystemRoot").map_or_else(|| PathBuf::from(r"C:\Windows"), PathBuf::from).join(r"System32\msiexec.exe")
    } else {
        "msiexec".into()
    }
}

/// Windows Installer çıkış kodu → "tamam", "iptal" ya da "hata-<kod>".
fn kurulum_sonucu(kod: Option<i32>) -> String {
    match kod {
        // 3010 ve 1641: kuruldu, Windows bir ara yeniden başlatılmak istiyor.
        Some(0 | 3010 | 1641) => "tamam".into(),
        Some(1602) => "iptal".into(),
        k => format!("hata-{}", k.unwrap_or(-1)),
    }
}

#[cfg(test)]
mod testler {
    use super::*;

    const DOSYALAR: &str = "https://github.com/bugragungoz/paratoner-risk-analizi/releases/download/";

    fn s(x: &str) -> Surum {
        Surum::coz(x).unwrap()
    }

    #[test]
    fn surumler_sayi_olarak_karsilastirilir() {
        assert!(s("v0.4.10") > s("0.4.9") && s("2.0.0") > s("1.99.99") && s("v1.11.0") == s("1.11.0"));
        for kotu in ["", "v1", "1.2", "1.2.3.4", "1.12.0-beta", "latest", "vv1.2.3"] {
            assert_eq!(Surum::coz(kotu), None, "{kotu}");
        }
        assert_eq!(Surum::bu_program().to_string(), env!("CARGO_PKG_VERSION"));
    }

    fn yanit(ad: &str, adres: &str, ozet: &str) -> String {
        format!(
            r#"{{"tag_name":"v9.8.7","published_at":"2027-01-10T19:07:21Z","body":"**Yeni** özellik",
            "assets":[{{"name":"Kesif-1.0.0-arm64.apk","size":3,"digest":"sha256:{0}","browser_download_url":"{DOSYALAR}v9.8.7/Kesif-1.0.0-arm64.apk"}},
            {{"name":"{ad}","size":5,"digest":"{ozet}","browser_download_url":"{adres}"}}]}}"#,
            "ab".repeat(32)
        )
    }

    #[test]
    fn yalnizca_beklenen_paket_kabul_edilir() {
        let ad = "Paratoner-Risk-Analizi-9.8.7-x64.msi";
        let adres = format!("{DOSYALAR}v9.8.7/{ad}");
        let ozet = format!("sha256:{}", "0F".repeat(32));
        assert_eq!(Adresler::github().dosyalar, DOSYALAR);
        let y = yayin_coz(&yanit(ad, &adres, &ozet), DOSYALAR).unwrap();
        assert_eq!((y.surum, y.tarih.as_str(), y.aciklama.as_str()), (s("9.8.7"), "2027-01-10", "Yeni özellik"));
        assert_eq!(y.paket.unwrap().sha256, "0f".repeat(32));
        for (ad, adres, ozet) in [
            (ad, "https://example.com/Paratoner-Risk-Analizi-9.8.7-x64.msi", ozet.as_str()),
            (ad, "http://github.com/bugragungoz/paratoner-risk-analizi/releases/download/v9.8.7/Paratoner-Risk-Analizi-9.8.7-x64.msi", ozet.as_str()),
            (ad, adres.as_str(), "sha256:0f0f"),
            (ad, adres.as_str(), ""),
            ("Paratoner-Risk-Analizi-9.8.6-x64.msi", adres.as_str(), ozet.as_str()),
        ] {
            assert_eq!(yayin_coz(&yanit(ad, adres, ozet), DOSYALAR).unwrap().paket, None, "{ad} {adres} {ozet}");
        }
        assert!(yayin_coz("<html>", DOSYALAR).is_none() && yayin_coz("{}", DOSYALAR).is_none());
    }

    #[test]
    fn aradaki_surumlerin_yenilikleri() {
        let g = "# Günlük\n\n## [Yayımlanmadı]\n- Sonra\n\n## [1.13.0] - x\n\n### Eklendi\n- **Bir** şey,\n  iki satırda.\n- `iki`\n\n## 1.12.0 (x)\n- Üç\n\n## [1.11.0] - x\n- Eski\n";
        assert_eq!(yenilikler(g, s("1.11.0"), s("1.13.0")), "Eklendi\n• Bir şey, iki satırda.\n• iki\n1.12.0\n• Üç");
        assert_eq!(yenilikler(g, s("1.13.0"), s("1.13.0")), "");
        // Deponun kendi günlüğü okunabiliyor.
        let kendi = include_str!("../../CHANGELOG.md");
        assert!(yenilikler(kendi, s("1.10.0"), s("1.11.0")).contains('•'));
    }

    #[test]
    fn kurulum_kodlari() {
        assert_eq!(kurulum_sonucu(Some(0)), "tamam");
        assert_eq!(kurulum_sonucu(Some(3010)), "tamam");
        assert_eq!(kurulum_sonucu(Some(1602)), "iptal");
        assert_eq!(kurulum_sonucu(Some(1603)), "hata-1603");
        assert_eq!(kurulum_sonucu(None), "hata--1");
    }

    /// Tek dosya sunan yerel sunucudan indirir: doğru, bozuk, yarım, iptal edilmiş ve bağlantısız.
    #[tokio::test]
    async fn paket_iner_ve_ozeti_denetlenir() {
        let sunucu = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let kok = format!("http://{}", sunucu.local_addr().unwrap());
        std::thread::spawn(move || {
            for b in sunucu.incoming() {
                let mut b = b.unwrap();
                let mut t = [0; 2048];
                let n = b.read(&mut t).unwrap();
                let istek = String::from_utf8_lossy(&t[..n]).to_lowercase();
                assert!(istek.contains("user-agent: paratoner-risk-analizi\r\n"), "{istek}");
                let uzunluk = if istek.starts_with("get /yarim") { 9 } else { 5 };
                let _ = write!(b, "HTTP/1.1 200 OK\r\nContent-Length: {uzunluk}\r\nConnection: close\r\n\r\nhello");
            }
        });
        let klasor = std::env::temp_dir().join(format!("paratoner güncelleme {}", std::process::id()));
        let i = istemci(&Adresler { yalniz_https: false, ..Adresler::github() }).unwrap();
        let dogru = "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824";
        let p = |ad: &str, ozet: &str, boyut| Paket { ad: ad.into(), adres: format!("{kok}/{ad}"), boyut, sha256: ozet.into() };
        let devam = AtomicBool::new(false);

        let d = paketi_indir(&i, &p("a.msi", dogru, 5), &klasor, &devam, |_| {}).await.unwrap().unwrap();
        assert_eq!(std::fs::read(&d).unwrap(), b"hello");
        // Zaten inmişse yeniden istenmez.
        let yok = Paket { adres: "http://127.0.0.1:1/".into(), ..p("a.msi", dogru, 5) };
        assert_eq!(paketi_indir(&i, &yok, &klasor, &devam, |_| {}).await, Ok(Some(d)));

        assert!(paketi_indir(&i, &p("bozuk.msi", &"00".repeat(32), 5), &klasor, &devam, |_| {}).await.unwrap_err().contains("özet"));
        assert!(paketi_indir(&i, &p("buyuk.msi", dogru, 4), &klasor, &devam, |_| {}).await.is_err());
        assert!(paketi_indir(&i, &p("yarim.msi", dogru, 9), &klasor, &devam, |_| {}).await.is_err());
        assert_eq!(paketi_indir(&i, &p("iptal.msi", dogru, 5), &klasor, &AtomicBool::new(true), |_| {}).await, Ok(None));
        let kapali = Paket { adres: "http://127.0.0.1:1/".into(), ..p("k.msi", dogru, 5) };
        assert!(paketi_indir(&i, &kapali, &klasor, &devam, |_| {}).await.unwrap_err().contains("ulaşılamıyor"));
        // http kabul edilmez.
        assert!(paketi_indir(&istemci(&Adresler::github()).unwrap(), &p("h.msi", dogru, 5), &klasor, &devam, |_| {}).await.is_err());
        let kalan: Vec<_> = std::fs::read_dir(&klasor).unwrap().map(|e| e.unwrap().file_name()).collect();
        assert_eq!(kalan, ["a.msi"], "yarım dosya kalmaz");
        let _ = std::fs::remove_dir_all(klasor);
    }
}
