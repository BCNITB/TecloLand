<script lang="ts">
  import { onMount } from 'svelte';
  import { carFor, newCars, nextCar, ownedCars } from '../../core/rewards/cars';
  import { settings } from '../../core/settings';
  import { profiles } from '../../core/storage';
  import { carSvg } from '../../games/race/cars';
  import { t, tn } from '../../i18n';
  import OptionGroup from '../components/OptionGroup.svelte';
  import { paletteFor } from './palette';

  /** `gained`: estrellas recién ganadas, para avisar de un coche nuevo. */
  let { gained = 0 }: { gained?: number } = $props();

  const stars = profiles.get().active?.rewards.stars ?? 0;
  const { edge } = paletteFor(document.documentElement.dataset.theme);
  const next = nextCar(stars);
  let chosen = $state(carFor(settings.get().car, stars));

  // También cambia desde fuera: otro perfil o «volver a los ajustes del principio».
  onMount(() => settings.subscribe((next) => (chosen = carFor(next.car, stars))));

  const options = $derived(ownedCars(stars).map((value) => ({ value, label: t(`car.${value}`) })));
  const fresh = $derived(newCars(stars - gained, stars));
</script>

<div class="cars">
  {#each fresh as id (id)}
    <p><strong>{t('car.new')} {t(`car.${id}`)}</strong></p>
  {/each}
  <!-- Con uno solo no hay nada que elegir. -->
  {#if options.length > 1}
    <OptionGroup legend={t('car.title')} {options} value={chosen} onchange={(car) => settings.set({ car })}>
      {#snippet icon(id)}
        <img src="data:image/svg+xml,{encodeURIComponent(carSvg(id, edge))}" alt="" width="62" height="36" />
      {/snippet}
    </OptionGroup>
  {/if}
  {#if next}<p>{tn('car.next', next.missing)}</p>{/if}
</div>

<style>
  .cars {
    display: grid;
    gap: var(--space-2);
    min-width: 0;
    margin-block: var(--space-3);
  }

  p {
    margin: 0;
  }
</style>
