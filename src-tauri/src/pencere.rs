//! Ana pencerenin açılışı: ilk açılışta ekranı kaplar; ayar kapatılırsa son boyut ve yer kullanılır.
//! Yer ve iki pencere ayarı uygulamanın ayar klasöründeki pencere.json dosyasında durur, çünkü
//! pencere arayüz yüklenmeden önce yerine oturur.

use serde::{Deserialize, Serialize};
use std::{path::PathBuf, sync::Mutex};
use tauri::{AppHandle, Manager, PhysicalPosition, PhysicalSize, Runtime, WebviewWindow, WindowEvent};

/// Kaplı pencere küçültülünce gelen boyut (mantıksal piksel); ekran küçükse ekranın yüzde 85'i.
const OLAGAN: (f64, f64) = (1440.0, 880.0);
const EKRAN_ORANI: f64 = 0.85;
/// Son yerin geçerli sayılması için bir ekranda görünmesi gereken en az alan (fiziksel piksel).
const GORUNEN_EN_AZ: i64 = 100;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct Yer {
    x: i32,
    y: i32,
    genislik: u32,
    yukseklik: u32,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Pencere {
    /// Açılışta ekranı kapla.
    doldur: bool,
    /// Programın kendi başlık çubuğu yerine sistemin çubuğu.
    sistem_cubugu: bool,
    /// Kaplı ya da tam ekran değilken son yer.
    yer: Option<Yer>,
    /// Kapanırken kaplıydı.
    kapli: bool,
}

impl Default for Pencere {
    fn default() -> Self {
        Pencere { doldur: true, sistem_cubugu: false, yer: None, kapli: false }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PencereAyari {
    doldur: bool,
    sistem_cubugu: bool,
}

pub struct PencereDurumu(Mutex<Pencere>);

impl PencereDurumu {
    pub fn yeni() -> Self {
        PencereDurumu(Mutex::new(Pencere::default()))
    }

    fn ile<T>(&self, fn_: impl FnOnce(&mut Pencere) -> T) -> T {
        fn_(&mut self.0.lock().unwrap_or_else(|e| e.into_inner()))
    }
}

fn dosya<R: Runtime>(app: &AppHandle<R>) -> Option<PathBuf> {
    app.path().app_config_dir().ok().map(|k| k.join("pencere.json"))
}

/// Yazılamazsa program çalışmaya devam eder; yalnızca yer hatırlanmaz.
fn sakla<R: Runtime>(app: &AppHandle<R>, p: &Pencere) -> std::io::Result<()> {
    let Some(yol) = dosya(app) else { return Ok(()) };
    if let Some(klasor) = yol.parent() {
        std::fs::create_dir_all(klasor)?;
    }
    std::fs::write(yol, serde_json::to_vec_pretty(p)?)
}

/// Yerin yeterli bölümü ekranlardan birinde mi (ekran çıkarılmış olabilir).
fn ekranda(yer: &Yer, ekranlar: &[(i32, i32, u32, u32)]) -> bool {
    ekranlar.iter().any(|&(x, y, g, h)| {
        let kesisim = |a: i32, an: u32, b: i32, bn: u32| (a as i64 + an as i64).min(b as i64 + bn as i64) - (a as i64).max(b as i64);
        kesisim(yer.x, yer.genislik, x, g) >= GORUNEN_EN_AZ && kesisim(yer.y, yer.yukseklik, y, h) >= GORUNEN_EN_AZ
    })
}

/// Ekrana göre olağan boyut (fiziksel piksel).
fn olagan_boyut(ekran: (u32, u32), olcek: f64) -> (u32, u32) {
    let en_cok = (ekran.0 as f64 * EKRAN_ORANI, ekran.1 as f64 * EKRAN_ORANI);
    ((OLAGAN.0 * olcek).min(en_cok.0).round() as u32, (OLAGAN.1 * olcek).min(en_cok.1).round() as u32)
}

/// Gizli oluşturulan pencereyi yerine koyar ve gösterir. Bir adım başarısız olsa da pencere açılır.
pub fn ac<R: Runtime>(app: &AppHandle<R>) {
    let Some(w) = app.get_webview_window("main") else { return };
    let p: Pencere = dosya(app).and_then(|d| std::fs::read(d).ok()).and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or_default();
    app.state::<PencereDurumu>().ile(|d| *d = p.clone());

    if p.sistem_cubugu {
        let _ = w.set_decorations(true);
    }
    let ekranlar: Vec<_> = w
        .available_monitors()
        .unwrap_or_default()
        .iter()
        .map(|m| (m.position().x, m.position().y, m.size().width, m.size().height))
        .collect();
    match p.yer.filter(|y| !p.doldur && ekranda(y, &ekranlar)) {
        Some(y) => {
            let _ = w.set_size(PhysicalSize::new(y.genislik, y.yukseklik));
            let _ = w.set_position(PhysicalPosition::new(y.x, y.y));
        }
        None => {
            if let Ok(Some(m)) = w.primary_monitor() {
                let (g, h) = olagan_boyut((m.size().width, m.size().height), m.scale_factor());
                let _ = w.set_size(PhysicalSize::new(g, h));
                let orta = |bas: i32, ekran: u32, pencere: u32| bas + (ekran.saturating_sub(pencere) / 2) as i32;
                let _ = w.set_position(PhysicalPosition::new(orta(m.position().x, m.size().width, g), orta(m.position().y, m.size().height, h)));
            }
        }
    }
    if p.doldur || p.kapli {
        let _ = w.maximize();
    }
    let _ = w.show();
    let _ = w.set_focus();
}

/// Taşınan ve boyutlanan pencerenin yerini izler, kapanırken yazar.
pub fn olay<R: Runtime>(w: &WebviewWindow<R>, olay: &WindowEvent) {
    let durum = w.state::<PencereDurumu>();
    match olay {
        WindowEvent::Moved(_) | WindowEvent::Resized(_) => {
            let evet = |r: tauri::Result<bool>| r.unwrap_or(true);
            if evet(w.is_minimized()) || evet(w.is_fullscreen()) || !w.is_visible().unwrap_or(false) {
                return;
            }
            let kapli = evet(w.is_maximized());
            let yer = match (w.outer_position(), w.inner_size()) {
                (Ok(k), Ok(b)) if !kapli && b.width > 0 && b.height > 0 => Some(Yer { x: k.x, y: k.y, genislik: b.width, yukseklik: b.height }),
                _ => None,
            };
            durum.ile(|p| {
                p.kapli = kapli;
                if yer.is_some() {
                    p.yer = yer;
                }
            });
        }
        WindowEvent::CloseRequested { .. } | WindowEvent::Destroyed => {
            let p = durum.ile(|p| p.clone());
            if let Err(e) = sakla(w.app_handle(), &p) {
                log::warn!("Pencere yeri yazılamadı: {e}");
            }
        }
        _ => {}
    }
}

#[tauri::command]
pub fn pencere_ayari_oku(durum: tauri::State<'_, PencereDurumu>) -> PencereAyari {
    durum.ile(|p| PencereAyari { doldur: p.doldur, sistem_cubugu: p.sistem_cubugu })
}

#[tauri::command]
pub fn pencere_ayari_yaz<R: Runtime>(
    app: AppHandle<R>,
    pencere: WebviewWindow<R>,
    durum: tauri::State<'_, PencereDurumu>,
    doldur: bool,
    sistem_cubugu: bool,
) -> Result<(), String> {
    let p = durum.ile(|p| {
        p.doldur = doldur;
        p.sistem_cubugu = sistem_cubugu;
        p.clone()
    });
    pencere.set_decorations(sistem_cubugu).map_err(|e| e.to_string())?;
    sakla(&app, &p).map_err(|e| e.to_string())
}

#[cfg(test)]
mod testler {
    use super::*;

    #[test]
    fn eksik_ya_da_eski_dosya_varsayilanla_tamamlanir() {
        let p: Pencere = serde_json::from_str(r#"{"sistemCubugu":true}"#).unwrap();
        assert!(p.doldur && p.sistem_cubugu && p.yer.is_none());
    }

    #[test]
    fn cikarilmis_ekrandaki_yer_kullanilmaz() {
        let ana = (0, 0, 1920, 1080);
        let yer = |x, y| Yer { x, y, genislik: 1200, yukseklik: 800 };
        assert!(ekranda(&yer(100, 50), &[ana]));
        assert!(!ekranda(&yer(2000, 50), &[ana]));
        assert!(ekranda(&yer(2000, 50), &[ana, (1920, 0, 1920, 1080)]));
        assert!(!ekranda(&yer(-1150, 50), &[ana]), "yalnızca 50 piksel görünüyor");
        assert!(!ekranda(&yer(0, 0), &[]));
    }

    #[test]
    fn olagan_boyut_ekrana_sigar() {
        assert_eq!(olagan_boyut((1920, 1080), 1.0), (1440, 880));
        assert_eq!(olagan_boyut((1280, 720), 1.0), (1088, 612));
        assert_eq!(olagan_boyut((3840, 2160), 1.5), (2160, 1320));
    }
}
