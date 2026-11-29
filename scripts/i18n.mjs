// Falla si los idiomas no tienen las mismas claves, variables y formas plurales.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const LOCALES = ['gl', 'es', 'ca', 'eu'];
const REFERENCE = 'es';
const ROOT = join(import.meta.dirname, '../src/i18n');

const errors = [];
const all = Object.fromEntries(LOCALES.map((locale) => [locale, load(locale)]));
const reference = all[REFERENCE];

function load(locale) {
  const text = readFileSync(join(ROOT, `${locale}.json`), 'utf8');
  const keys = [...text.matchAll(/^\s*"([^"]+)"\s*:/gm)].map(([, key]) => key);
  const repeated = keys.filter((key, index) => keys.indexOf(key) !== index);
  errors.push(...repeated.map((key) => `${locale}: repetida ${key}`));
  return JSON.parse(text);
}

const variables = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort().join(' ');

for (const locale of LOCALES) {
  const messages = all[locale];
  for (const key of Object.keys(reference)) {
    if (!Object.hasOwn(messages, key)) errors.push(`${locale}: falta ${key}`);
  }
  for (const [key, text] of Object.entries(messages)) {
    if (!Object.hasOwn(reference, key)) errors.push(`${locale}: sobra ${key}`);
    else if (variables(text) !== variables(reference[key])) errors.push(`${locale}: variables de ${key}`);
    if (text.trim() === '') errors.push(`${locale}: vacía ${key}`);
    // «.one» suelto puede ser una clave normal; con «.other» es un plural.
    const pair = key.replace(/\.other$/, '.one');
    if (!Object.hasOwn(messages, pair)) errors.push(`${locale}: falta la forma plural ${pair}`);
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`i18n: ${Object.keys(reference).length} claves en ${LOCALES.length} idiomas`);
