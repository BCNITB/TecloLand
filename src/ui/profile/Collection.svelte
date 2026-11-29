<script lang="ts">
  import { COLLECTIBLES, nextCollectible, type Rewards } from '../../core/rewards/rewards';
  import { t } from '../../i18n';
  import Picture from '../art/Picture.svelte';
  import { STAR, STICKERS } from '../art/pictures';
  import Card from '../components/Card.svelte';

  let { rewards }: { rewards: Rewards } = $props();
  const next = $derived(nextCollectible(rewards));
</script>

<Card title={t('profile.stars')}>
  <p class="total">
    {t('profile.starsTotal')}
    <strong data-testid="profile-stars">{rewards.stars}</strong>
    <Picture drawing={STAR} size="2rem" />
  </p>
  <p>
    {#if next}{t('profile.nextSticker')} <strong>{next.missing}</strong>{:else}{t('profile.allStickers')}{/if}
  </p>
</Card>

<Card title={t('profile.collection')}>
  <p>{t('profile.collected')} <strong>{rewards.collectibles.length} / {COLLECTIBLES.length}</strong></p>
  <ul>
    {#each COLLECTIBLES as { id } (id)}
      {@const owned = rewards.collectibles.includes(id)}
      <li class={{ owned }}>
        {#if owned}
          <Picture drawing={STICKERS[id]} size="4rem" />
        {:else}
          <span class="picture" aria-hidden="true">?</span>
        {/if}
        {owned ? t(`sticker.${id}`) : t('profile.hidden')}
      </li>
    {/each}
  </ul>
</Card>

<style>
  p {
    margin: 0;
  }

  .total {
    font-size: var(--text-l);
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
    border: var(--border) dashed var(--color-border);
    border-radius: var(--radius-m);
    text-align: center;
  }

  .owned {
    border-style: solid;
    background: var(--color-selected);
  }

  .picture {
    font-size: 2.5rem;
    line-height: 4rem;
  }
</style>
