// Logoya tıklayınca açılan tek menü: dosya işleri, yardım, program. Üst çubukta duran komutlar
// (kaydet, geri al, hesap, rapor) burada yinelenmez; Ayarlar, menüde arandığı için ayrıktır.

import * as Menu from '@radix-ui/react-dropdown-menu';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { useProje } from '../durum/ProjeSaglayici';
import { useMetinler } from '../ortak/useMetinler';
import { tauriMi } from '../platform/tauri';

export interface ProgramKomutlari {
  yeni: () => void;
  ac: () => void;
  sonDosyaAc: (yol: string) => void;
  farkliKaydet: () => void;
  kmlIceAktar: () => void;
  kmlDisaAktar: () => void;
  altlikEkle: () => void;
  dxfYaz: () => void;
  kayitlariAc: () => void;
  kisayollar: () => void;
  komutAra: () => void;
  dxfKilavuzu: () => void;
  ayarlar: () => void;
  cikis: () => void;
}

const tarih = (ms: number, yerel: string) => new Date(ms).toLocaleString(yerel, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function Komut({ yap, tus, children }: { yap: () => void; tus?: string; children: ReactNode }) {
  return (
    <Menu.Item className="menu-satiri" onSelect={yap}>
      {children} {tus && <kbd>{tus}</kbd>}
    </Menu.Item>
  );
}

function AltMenu({ ad, children }: { ad: string; children: ReactNode }) {
  return (
    <Menu.Sub>
      <Menu.SubTrigger className="menu-satiri">
        {ad} <ChevronRight size={14} />
      </Menu.SubTrigger>
      <Menu.Portal>
        <Menu.SubContent className="dosya-menusu" sideOffset={4} collisionPadding={8}>
          {children}
        </Menu.SubContent>
      </Menu.Portal>
    </Menu.Sub>
  );
}

export function ProgramMenusu({ k, tetikleyici }: { k: ProgramKomutlari; tetikleyici: ReactNode }) {
  const { sonDosyalar } = useProje();
  const m = useMetinler();
  const t = m.ust;
  const masaustu = tauriMi();
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>{tetikleyici}</Menu.Trigger>
      <Menu.Portal>
        {/* Açılan pencere odağı kendisi alır; menü odağı düğmeye geri çekmesin. */}
        <Menu.Content className="dosya-menusu" align="start" sideOffset={6} collisionPadding={8} onCloseAutoFocus={(e) => e.preventDefault()}>
          <Komut yap={k.yeni} tus="Ctrl+N">
            {t.yeniProje}
          </Komut>
          <Komut yap={k.ac} tus="Ctrl+O">
            {t.ac}
          </Komut>
          {masaustu && (
            <AltMenu ad={t.sonDosyalar}>
              {sonDosyalar.length === 0 && <div className="dosya-menusu-bos">{t.sonDosyaYok}</div>}
              {sonDosyalar.map((d) => (
                <Menu.Item key={d.yol} className="menu-satiri" title={d.yol} onSelect={() => k.sonDosyaAc(d.yol)}>
                  <span className="son-dosya-ad">{d.ad}</span>
                  <span className="son-dosya-tarih">{tarih(d.zaman, m.bicim.yerel)}</span>
                </Menu.Item>
              ))}
              <Menu.Separator className="menu-ayrac" />
              <Komut yap={k.kayitlariAc}>{t.otomatikKayitlar}</Komut>
            </AltMenu>
          )}
          <Komut yap={k.farkliKaydet} tus="Ctrl+Shift+S">
            {t.farkliKaydet}
          </Komut>
          <AltMenu ad={t.aktarim}>
            <Komut yap={k.kmlIceAktar}>{m.kml.iceAktar}</Komut>
            <Komut yap={k.kmlDisaAktar}>{m.kml.disaAktar}</Komut>
            <Menu.Separator className="menu-ayrac" />
            <Komut yap={k.altlikEkle}>{m.altlik.menu}</Komut>
            <Komut yap={k.dxfYaz}>{m.dxf.menu}</Komut>
          </AltMenu>
          <Menu.Separator className="menu-ayrac" />
          <Komut yap={k.komutAra} tus="Ctrl+K">
            {t.komutAra}
          </Komut>
          <Komut yap={k.kisayollar} tus="F1">
            {t.kisayollar}
          </Komut>
          <Komut yap={k.dxfKilavuzu}>{t.dxfKilavuzu}</Komut>
          <Menu.Separator className="menu-ayrac" />
          <Komut yap={k.ayarlar} tus="Ctrl+,">
            {t.ayarlar}
          </Komut>
          {masaustu && (
            <Komut yap={k.cikis} tus="Alt+F4">
              {t.cikis}
            </Komut>
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
