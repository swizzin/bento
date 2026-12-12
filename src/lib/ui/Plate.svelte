<script lang="ts">
  import type { App } from '#lib/api.gen';
  import { initial } from '#lib/apps';
  import { iconFor, iconSrc } from '#lib/icons';

  let { app, lazy = false }: { app: App; lazy?: boolean } = $props();

  const icon = $derived(iconFor(app));
</script>

<span class="plate" class:icon data-plate={icon?.plate} aria-hidden="true">
  {#if icon}
    <img
      src={iconSrc(icon)}
      width="24"
      height="24"
      alt=""
      decoding="async"
      loading={lazy ? 'lazy' : undefined}
    />
  {:else}
    {initial(app.title)}
  {/if}
</span>
