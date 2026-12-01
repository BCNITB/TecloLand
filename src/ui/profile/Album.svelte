<script lang="ts">
  import { CREATURES, type CreatureId } from '../../core/rewards/creatures';
  import { t } from '../../i18n';
  import Card from '../components/Card.svelte';
  import CreaturePicture from '../games/CreaturePicture.svelte';

  let { creatures }: { creatures: readonly CreatureId[] } = $props();
</script>

<Card title={t('profile.album')}>
  <p>{t('profile.albumText')}</p>
  <p>
    {t('profile.creatures')}
    <strong data-testid="profile-creatures">{creatures.length} / {CREATURES.length}</strong>
  </p>
  <!-- Solo las que se tienen: las demás no se saben hasta que salen. -->
  <ul>
    {#each creatures as id (id)}
      <li>
        <CreaturePicture {id} />
        {t(`creature.${id}`)}
      </li>
    {/each}
  </ul>
</Card>

<style>
  p {
    margin: 0;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(8rem, 100%), 1fr));
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: grid;
    justify-items: center;
    padding: var(--space-2);
    border: var(--border) solid var(--color-border);
    border-radius: var(--radius-m);
    background: var(--color-selected);
    text-align: center;
  }
</style>
