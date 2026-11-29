<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Route } from '../../core/router/router';
  import { t } from '../../i18n';

  let { route, children }: { route: Route; children?: Snippet } = $props();
</script>

<h1 tabindex="-1">{t(`${route}.title`)}</h1>
<p>{t(`${route}.intro`)}</p>
{@render children?.()}
