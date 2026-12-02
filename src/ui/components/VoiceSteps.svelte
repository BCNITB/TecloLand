<script lang="ts">
  import { detectPlatform } from '../../core/voice';
  import { t } from '../../i18n';

  const platform = detectPlatform(navigator.userAgent, navigator.maxTouchPoints);
</script>

<p>{t(`voiceHelp.steps.${platform}`)}</p>
<p>{t('voiceHelp.unsure')}</p>
