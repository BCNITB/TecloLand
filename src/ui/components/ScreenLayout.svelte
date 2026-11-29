<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Route } from '../../core/router/router';
  import { t } from '../../i18n';

  interface Props {
    route: Route;
    /** Sustituyen a los textos de la ruta. */
    title?: string;
    intro?: string;
    children?: Snippet;
  }
  let { route, title, intro, children }: Props = $props();
</script>

<h1 tabindex="-1">{title ?? t(`${route}.title`)}</h1>
<p>{intro ?? t(`${route}.intro`)}</p>
{@render children?.()}
