<script lang="ts">
  import type { App } from '#lib/api.gen';
  import { filterApps, groupApps } from '#lib/apps';
  import type { Grouping } from '#lib/prefs';
  import type { StatusMap } from '#lib/status';
  import AppItem from './AppItem.svelte';

  let {
    apps,
    query,
    grouping,
    statuses
  }: {
    apps: App[];
    query: string;
    grouping: Grouping;
    statuses: StatusMap;
  } = $props();

  const filtered = $derived(filterApps(apps, query));
  const sections = $derived(groupApps(filtered));
  const typed = $derived(query.trim() !== '');
</script>

{#if filtered.length === 0}
  <p class="empty">no app matches “{query.trim()}”</p>
{:else}
  <div class="groups" class:flat={grouping === 'one-list'}>
    {#each sections as section (section.group)}
      <section aria-label={section.label}>
        <h2 class="group">{section.label}</h2>
        <div class="apps">
          {#each section.apps as app (app.id)}
            <AppItem {app} status={statuses[app.id]} first={typed && app.id === filtered[0].id} />
          {/each}
        </div>
      </section>
    {/each}
  </div>
{/if}
