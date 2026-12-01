<script lang="ts">
  import type { RewardGain } from '../../core/rewards/rewards';
  import { t } from '../../i18n';
  import Picture from '../art/Picture.svelte';
  import { STAR, STICKERS } from '../art/pictures';
  import CreaturePicture from '../games/CreaturePicture.svelte';

  let { gain }: { gain: RewardGain } = $props();
</script>

<p>
  {t('reward.stars')}
  <strong data-testid="reward-stars">{gain.stars}</strong>
  {#each { length: gain.stars }, index}
    <span class="pop" style:animation-delay="{index * 0.25}s"><Picture drawing={STAR} size="2.25rem" /></span>
  {/each}
</p>
{#each gain.collectibles as id (id)}
  <p>
    {t('reward.sticker')}
    <strong>{t(`sticker.${id}`)}</strong>
    <span class="pop"><Picture drawing={STICKERS[id]} size="4.5rem" /></span>
  </p>
{/each}
{#if gain.creatures.length > 0}
  <p>{t('reward.creatures')}</p>
  <ul>
    {#each gain.creatures as id (id)}
      <li>
        <span class="pop"><CreaturePicture {id} /></span>
        <strong>{t(`creature.${id}`)}</strong>
      </li>
    {/each}
  </ul>
{/if}

<style>
  p {
    margin-block: var(--space-2);
    font-size: var(--text-l);
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: grid;
    justify-items: center;
  }

  .pop {
    display: inline-block;
    animation: pop 0.5s ease-out backwards;
  }

  @keyframes pop {
    from {
      transform: scale(0);
    }

    70% {
      transform: scale(1.15);
    }
  }
</style>
