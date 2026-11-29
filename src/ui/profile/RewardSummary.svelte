<script lang="ts">
  import type { RewardGain } from '../../core/rewards/rewards';
  import { t } from '../../i18n';
  import { stickerEmoji } from './labels';

  let { gain }: { gain: RewardGain } = $props();
</script>

<p>
  {t('reward.stars')}
  <strong data-testid="reward-stars">{gain.stars}</strong>
  <span aria-hidden="true">{'⭐'.repeat(gain.stars)}</span>
</p>
{#each gain.collectibles as id (id)}
  <p>
    {t('reward.sticker')}
    <strong>{t(`sticker.${id}`)}</strong>
    <span aria-hidden="true">{stickerEmoji(id)}</span>
  </p>
{/each}

<style>
  p {
    margin-block: var(--space-2);
    font-size: var(--text-l);
  }
</style>
