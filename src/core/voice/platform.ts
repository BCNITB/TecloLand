export type Platform = 'windows' | 'macos' | 'chromeos' | 'android' | 'ios' | 'unknown';

/** Sistema del dispositivo. El iPad dice ser un Mac, pero con pantalla táctil. */
export function detectPlatform(userAgent: string, touchPoints = 0): Platform {
  if (/CrOS/.test(userAgent)) return 'chromeos';
  if (/Android/.test(userAgent)) return 'android';
  if (/iPhone|iPad|iPod/.test(userAgent)) return 'ios';
  if (/Macintosh/.test(userAgent)) return touchPoints > 1 ? 'ios' : 'macos';
  return /Windows NT/.test(userAgent) ? 'windows' : 'unknown';
}
