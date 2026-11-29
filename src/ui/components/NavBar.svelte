<script lang="ts">
  import { NAV_ROUTES, routeHref, type Route } from '../../core/router/router';
  import { t } from '../../i18n';

  let { current }: { current: Route } = $props();
</script>

<nav aria-label={t('nav.label')}>
  <ul>
    {#each NAV_ROUTES as route (route)}
      <li>
        <a href={routeHref(route)} aria-current={route === current ? 'page' : undefined}>
          {t(`${route}.title`)}
        </a>
      </li>
    {/each}
  </ul>
</nav>

<style>
  nav {
    --focus-color: var(--color-on-primary);
    background: var(--color-primary);
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0;
    padding: 0.75rem 1rem;
    list-style: none;
  }

  a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    padding: 0 1rem;
    border-radius: 0.75rem;
    color: var(--color-on-primary);
    font-weight: 600;
  }

  a:not([aria-current]) {
    text-decoration: none;
  }

  /* El activo se distingue por forma y subrayado, no solo por color. */
  a[aria-current='page'] {
    background: var(--color-bg);
    color: var(--color-primary);
    text-decoration-thickness: 0.2em;
  }
</style>
