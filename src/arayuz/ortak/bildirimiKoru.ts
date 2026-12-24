/**
 * Alttaki bildirime ("Geri al") tıklamak açık pencereyi kapatmaz. Radix bu olayı tıklama bittikten
 * sonra yollar; o sırada bildirim kapanmış, tıklanan düğme sayfadan çıkmış olabilir.
 */
export function bildirimiKoru(e: { target: EventTarget | null; preventDefault: () => void }) {
  if (e.target instanceof Element && (!e.target.isConnected || e.target.closest('.bildirim-kap'))) e.preventDefault();
}
