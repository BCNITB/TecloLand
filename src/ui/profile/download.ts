/** Guarda un texto como archivo, sin enviarlo a ningún sitio. */
export function downloadText(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Algunos navegadores leen la URL después del clic.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
