import { t } from '../../i18n';

/** Un carácter dicho o leído en una frase: el espacio, por su nombre. */
export function spoken(char: string): string {
  return char === ' ' ? t('speedTest.space') : char;
}
