import { useEffect, useState } from 'react';
import { useMetinler } from '../ortak/useMetinler';

interface Props {
  projeyeOdakla: () => void;
  turkiye: () => void;
}

/**
 * Haritaya sağ tık menüsü: yalnızca haritanın komutları. Metin kutularında tarayıcının kendi menüsü
 * kalır, başka yerde menü açılmaz.
 */
export function SagTikMenu(p: Props) {
  const [konum, setKonum] = useState<{ x: number; y: number } | null>(null);
  const t = useMetinler().sagTik;

  useEffect(() => {
    function sagTik(e: MouseEvent) {
      const hedef = e.target as HTMLElement;
      if (hedef.closest('input, textarea, [contenteditable="true"]')) return setKonum(null);
      e.preventDefault();
      if (!hedef.closest('.harita-kap')) return setKonum(null);
      setKonum({ x: Math.min(e.clientX, window.innerWidth - 250), y: Math.min(e.clientY, window.innerHeight - 90) });
    }
    const kapat = () => setKonum(null);
    const tus = (e: KeyboardEvent) => e.key === 'Escape' && kapat();
    document.addEventListener('contextmenu', sagTik);
    document.addEventListener('click', kapat);
    document.addEventListener('keydown', tus);
    window.addEventListener('blur', kapat);
    return () => {
      document.removeEventListener('contextmenu', sagTik);
      document.removeEventListener('click', kapat);
      document.removeEventListener('keydown', tus);
      window.removeEventListener('blur', kapat);
    };
  }, []);

  if (!konum) return null;
  return (
    <div className="sag-tik-menu" style={{ left: konum.x, top: konum.y }} onContextMenu={(e) => e.preventDefault()} role="menu">
      <button role="menuitem" onClick={p.projeyeOdakla}>
        {t.projeyeOdakla}
      </button>
      <button role="menuitem" onClick={p.turkiye}>
        {t.turkiye}
      </button>
    </div>
  );
}
