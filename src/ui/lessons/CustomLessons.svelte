<script lang="ts">
  import { tick } from 'svelte';
  import { customLessons, lessonTitle, type Lesson } from '../../core/lessons';
  import { routeHref } from '../../core/router/router';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import Dialog from '../components/Dialog.svelte';

  const HELP = ['lines', 'title', 'blank', 'limits'] as const;
  const id = $props.id();

  let lessons = $state.raw(customLessons.all());
  let persistent = $state(customLessons.isPersistent());
  let messages = $state.raw<readonly string[]>([]);
  let doomed = $state.raw<Lesson | null>(null);
  let asking = $state(false);
  let input: HTMLInputElement;

  function refresh() {
    lessons = customLessons.all();
    persistent = customLessons.isPersistent();
  }

  async function load() {
    const files = [...(input.files ?? [])];
    const next: string[] = [];
    for (const file of files) {
      const result = await customLessons.add(file);
      if ('error' in result) {
        next.push(`${t('custom.failed')} ${file.name}. ${t(`custom.error.${result.error}`)}`);
        continue;
      }
      next.push(`${t('custom.added')} ${lessonTitle(result.lesson)}.`);
      if (result.skipped > 0) next.push(`${t('custom.skipped')} ${result.skipped}.`);
    }
    input.value = ''; // el mismo archivo se puede elegir otra vez
    messages = next;
    refresh();
  }

  function ask(lesson: Lesson) {
    doomed = lesson;
    asking = true;
  }

  async function remove() {
    asking = false;
    if (!doomed) return;
    customLessons.remove(doomed.id);
    messages = [`${t('custom.removed')} ${lessonTitle(doomed)}.`];
    refresh();
    await tick();
    input.focus(); // el botón que abrió el diálogo ya no está
  }
</script>

<Card title={t('lessons.stage.custom')}>
  <p>{t('custom.text')}</p>
  <details>
    <summary>{t('custom.help')}</summary>
    <ul class="help">
      {#each HELP as item (item)}<li>{t(`custom.help.${item}`)}</li>{/each}
    </ul>
  </details>
  <div class="file">
    <label for="{id}-file">{t('custom.file')}</label>
    <input id="{id}-file" type="file" accept=".txt,text/plain" multiple bind:this={input} onchange={load} />
  </div>
  <div role="status" data-testid="custom-status">
    {#each messages as message, index (index)}<p>{message}</p>{/each}
    {#if !persistent}<p>{t('custom.notSaved')}</p>{/if}
  </div>
  {#if lessons.length > 0}
    <ul class="list">
      {#each lessons as lesson (lesson.id)}
        <li>
          <h3 id="title-{lesson.id}">{lessonTitle(lesson)}</h3>
          <div class="row">
            <Button href={routeHref('lesson', lesson.id)} describedBy="title-{lesson.id}">
              {t('lessons.open')}
            </Button>
            <Button variant="secondary" onclick={() => ask(lesson)} describedBy="title-{lesson.id}">
              {t('custom.remove')}
            </Button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</Card>

<Dialog bind:open={asking} title={t('custom.remove.title')}>
  <p><strong>{doomed ? lessonTitle(doomed) : ''}</strong></p>
  <p>{t('custom.remove.text')}</p>
  {#snippet actions()}
    <Button variant="secondary" onclick={() => (asking = false)}>{t('custom.remove.cancel')}</Button>
    <Button onclick={remove}>{t('custom.remove.confirm')}</Button>
  {/snippet}
</Dialog>

<style>
  p,
  h3 {
    margin: 0;
  }

  .help {
    margin: var(--space-2) 0 0;
  }

  summary {
    display: list-item;
    align-content: center;
    min-height: var(--target);
    cursor: pointer;
  }

  .file {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
  }

  label {
    font-weight: 700;
  }

  input {
    min-width: 0;
    min-height: var(--target);
    padding: var(--space-2);
    border: var(--border) dashed var(--color-border);
    border-radius: var(--radius-m);
  }

  .list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }
</style>
