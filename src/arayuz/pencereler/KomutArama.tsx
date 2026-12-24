// Komut arama (Ctrl+K): her komut ve her ayar adıyla ya da eş anlamlısıyla bulunur. Sağda tuşu ya da
// durduğu yer yazar; böylece yeri de öğrenilir.

import * as Dialog from '@radix-ui/react-dialog';
import { useMemo, useState } from 'react';
import { komutBul, type Komut } from '../durum/komutBul';
import { useMetinler } from '../ortak/useMetinler';

export function KomutArama({ komutlar, kapat }: { komutlar: readonly Komut[]; kapat: () => void }) {
  const t = useMetinler().komut;
  const [sorgu, setSorgu] = useState('');
  const [secili, setSecili] = useState(0);
  const bulunan = useMemo(() => komutBul(komutlar, sorgu), [komutlar, sorgu]);

  function calistir(k: Komut | undefined) {
    if (!k) return;
    kapat();
    k.yap();
  }

  function tus(e: React.KeyboardEvent) {
    const adim = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (adim && bulunan.length) {
      e.preventDefault();
      const yeni = (secili + adim + bulunan.length) % bulunan.length;
      setSecili(yeni);
      document.getElementById(`komut-${yeni}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      calistir(bulunan[secili]);
    }
  }

  return (
    <Dialog.Root open onOpenChange={(a) => !a && kapat()}>
      <Dialog.Portal>
        <Dialog.Overlay className="pencere-arkaplan" />
        <Dialog.Content className="pencere komut-arama" aria-describedby={undefined}>
          <Dialog.Title className="gorunmez">{t.baslik}</Dialog.Title>
          <input
            value={sorgu}
            onChange={(e) => {
              setSorgu(e.target.value);
              setSecili(0);
            }}
            onKeyDown={tus}
            placeholder={t.ipucu}
            role="combobox"
            aria-expanded
            aria-controls="komut-listesi"
            aria-activedescendant={bulunan.length ? `komut-${secili}` : undefined}
            aria-label={t.baslik}
          />
          <div id="komut-listesi" className="komut-listesi" role="listbox">
            {bulunan.map((k, i) => (
              <div key={k.ad} id={`komut-${i}`} role="option" aria-selected={i === secili} className="komut-satiri" onMouseMove={() => setSecili(i)} onClick={() => calistir(k)}>
                <span>{k.ad}</span>
                <span className="komut-yeri">{k.yer}</span>
              </div>
            ))}
            {bulunan.length === 0 && <p className="ipucu">{t.yok}</p>}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
