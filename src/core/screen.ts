// Layar penuh. Browser hanya mengizinkannya sebagai jawaban atas sentuhan pemain, jadi di HP diminta saat layar disentuh.
import { settings } from './core';
type Lock = ScreenOrientation & { lock?: (o: string) => Promise<void> };
const root = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> }, doc = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => Promise<void> };
export const canFull = !!(root.requestFullscreen || root.webkitRequestFullscreen);
export const isFull = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
// Hasil: '' berhasil, 'none' browser tidak mendukung, selain itu pesan penolakan dari browser.
export async function setFull(on: boolean): Promise<string> {
  if (on && !canFull) return 'none';
  try {
    if (on && !isFull()) await (root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen?.());
    else if (!on && isFull()) await (doc.exitFullscreen ? doc.exitFullscreen() : doc.webkitExitFullscreen?.());
  } catch (e) { return (e as Error).message || 'ditolak'; }
  if (on) await (screen.orientation as Lock | undefined)?.lock?.('landscape').catch(() => { }); // gagal mengunci arah tidak apa-apa
  return '';
}
export function autoFull() {
  if (!canFull) return;
  addEventListener('pointerup', e => { if (e.pointerType === 'touch' && settings.full && !isFull() && !(e.target as Element).closest?.('input, textarea, [data-k=full], .fsbtn')) void setFull(true); }, true);
}
