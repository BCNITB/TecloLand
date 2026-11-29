<script lang="ts">
  import type { RewardGain } from '../../core/rewards/rewards';
  import { t } from '../../i18n';
  import Picture from '../art/Picture.svelte';
  import { STAR, STICKERS } from '../art/pictures';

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

<style>
  p {
    margin-block: var(--space-2);
    font-size: var(--text-l);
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
