import { expect, test, type Page } from '@playwright/test';
import { KEY_GROUPS, keyMessage } from '../../src/core/voice/messages';
import es from '../../src/i18n/es.json' with { type: 'json' };

type Said = { text: string; rate: number; volume: number; voice: string | undefined };
type FakeWindow = Window & { said: Said[] };

/** Síntesis simulada: registra lo dicho y termina enseguida. */
async function fakeSpeech(page: Page, voices: { lang: string; localService: boolean; name: string }[]) {
  await page.addInitScript((list) => {
    const said: unknown[] = [];
    class Utterance {
      onstart?: () => void;
      onend?: () => void;
      voice?: { name: string };
      lang = '';
      rate = 1;
      volume = 1;
      constructor(public text: string) {}
    }
    const synth = {
      getVoices: () => list,
      cancel: () => undefined,
      addEventListener: () => undefined,
      speak: (u: Utterance) => {
        if (u.text.trim()) said.push({ text: u.text, rate: u.rate, volume: u.volume, voice: u.voice?.name });
        setTimeout(() => {
          u.onstart?.();
          u.onend?.();
        });
      },
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance });
    Object.assign(window, { said });
  }, voices);
}

const LOCAL = { lang: 'es-ES', localService: true, name: 'Voz local' };
const REMOTE = { lang: 'es-ES', localService: false, name: 'Voz remota' };
const said = (page: Page) => page.evaluate(() => (window as unknown as FakeWindow).said);

async function openTest(page: Page) {
  await page.goto('/#/voiceTest');
  await expect(page.locator('main h1')).toBeVisible();
}

test('cada tecla se pronuncia con su nombre y la voz local', async ({ page }) => {
  await fakeSpeech(page, [REMOTE, LOCAL]);
  await openTest(page);
  const expected = Object.values(KEY_GROUPS).flatMap((keys) =>
    keys.map((key) => keyMessage(key)?.spoken ?? key),
  );
  const buttons = await page.locator('main li button').all();
  for (const [i, button] of buttons.entries()) {
    await button.click();
    // Sin esperar, el clic siguiente (`urgent`) cortaría este.
    await expect.poll(async () => (await said(page)).length).toBe(i + 1);
  }
  expect((await said(page)).map(({ text }) => text)).toEqual(expected);
  expect(new Set((await said(page)).map(({ voice }) => voice))).toEqual(new Set([LOCAL.name]));
});

test('F2 repite y «Decir todas» sigue la cola', async ({ page }) => {
  await fakeSpeech(page, [LOCAL]);
  await openTest(page);
  await page.getByRole('button', { name: 'ñ eñe', exact: true }).click();
  await expect(page.getByTestId('voice-last')).toHaveText(`eñe (${es['voiceTest.channel.speech']})`);
  await page.keyboard.press('F2');
  await expect.poll(async () => (await said(page)).map(({ text }) => text)).toEqual(['eñe', 'eñe']);
  await page.getByRole('button', { name: es['voiceTest.playAll'] }).click();
  await expect.poll(async () => (await said(page)).length).toBe(2 + Object.values(KEY_GROUPS).flat().length);
});

test('usa la velocidad y el volumen de los ajustes', async ({ page }) => {
  await fakeSpeech(page, [LOCAL]);
  await page.goto('/#/settings');
  await page.getByRole('slider', { name: es['settings.voiceRate'] }).fill('0.7');
  await page.getByRole('slider', { name: es['settings.voiceVolume'] }).fill('0.4');
  await page.getByRole('button', { name: es['settings.voiceSample'] }).click();
  await expect
    .poll(() => said(page))
    .toEqual([{ text: es['voice.ui.sample'], rate: 0.7, volume: 0.4, voice: LOCAL.name }]);
});

test('sin voz local, el texto se ve y se anuncia', async ({ page }) => {
  await fakeSpeech(page, [REMOTE]);
  await openTest(page);
  await expect(page.getByText(es['voiceTest.noDevice'])).toBeVisible();
  await page.getByRole('button', { name: 'ñ eñe', exact: true }).click();
  const caption = page.getByTestId('voice-caption');
  await expect(caption).toHaveAttribute('aria-live', 'polite');
  await expect(caption).toHaveText('eñe');
  expect(await said(page)).toEqual([]);
});

test('con lector de pantalla la voz calla y se anuncia el texto; al cambiar de pantalla desaparece', async ({
  page,
}) => {
  await fakeSpeech(page, [LOCAL]);
  await page.goto('/#/settings');
  await page.getByRole('switch', { name: es['settings.screenReaderMode'] }).check();
  await page.getByRole('button', { name: es['settings.voiceSample'] }).click();
  await expect(page.getByTestId('voice-caption')).toHaveText(es['voice.ui.sample']);
  expect(await said(page)).toEqual([]);
  await page.getByRole('link', { name: es['settings.voiceTest'] }).click();
  await expect(page.getByRole('heading', { level: 1, name: es['voiceTest.title'] })).toBeFocused();
  await expect(page.getByTestId('voice-caption')).toBeEmpty();
});
