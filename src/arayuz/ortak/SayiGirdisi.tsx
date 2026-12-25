import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react';
import { ondalikSayi } from '../../core';
import { sayiYaz } from './sayiYaz';
import { useMetinler } from './useMetinler';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  deger: number | null | undefined;
  degisti: (deger: number | null) => void;
  /** Kabul edilen en küçük değer (dahil değil ise `asgariHaric`). */
  asgari?: number;
  asgariHaric?: boolean;
  /** Kabul edilen en büyük değer (dahil). */
  azami?: number;
}

/**
 * Virgüllü ve noktalı ondalık girişi ("3,5", "3.5") kabul eden sayı kutusu. Geçersiz ya da aralık dışı girişte kutu
 * işaretlenir ve değer boş (null) bildirilir: kutuda "9x" yazarken önceki 9 kaydedilmesin.
 */
export function SayiGirdisi({ deger, degisti, asgari, asgariHaric, azami, className = '', ...geri }: Props) {
  const m = useMetinler();
  const [metin, setMetin] = useState(deger === null || deger === undefined ? '' : sayiYaz(deger, m));

  /** Bu kutunun son bildirdiği değer: aynısı geri gelince yazılan metin değiştirilmez. */
  const bildirilen = useRef<number | null>(deger ?? null);

  useEffect(() => {
    const yeni = deger ?? null;
    if (yeni === bildirilen.current) return;
    bildirilen.current = yeni;
    setMetin(yeni === null ? '' : sayiYaz(yeni, m));
  }, [deger, m]);

  const aralikta = (n: number) => (asgari === undefined || (asgariHaric ? n > asgari : n >= asgari)) && (azami === undefined || n <= azami);
  const sayi = ondalikSayi(metin);
  const aralikDisi = sayi !== null && !aralikta(sayi);
  const gecersiz = (metin.trim() !== '' && sayi === null) || aralikDisi;

  return (
    <input
      {...geri}
      inputMode="decimal"
      className={`${className} ${gecersiz ? 'girdi-hatali' : ''}`}
      value={metin}
      aria-invalid={gecersiz}
      onChange={(e) => {
        setMetin(e.target.value);
        const n = ondalikSayi(e.target.value);
        const yeni = n !== null && aralikta(n) ? n : null;
        bildirilen.current = yeni;
        degisti(yeni);
      }}
    />
  );
}
