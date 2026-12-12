<script lang="ts">
  import type { App } from '#lib/api.gen';
  import { emptyLine, filterApps, groupApps } from '#lib/apps';
  import type { Grouping, Layout } from '#lib/prefs';
  import type { StatusMap } from '#lib/status';
  import AppItem from './AppItem.svelte';

  let {
    apps,
    query,
    grouping,
    layout,
    statuses,
    targetId = null
  }: {
    apps: App[];
    query: string;
    grouping: Grouping;
    layout: Layout;
    statuses: StatusMap;
    targetId?: string | null;
  } = $props();

  const filtered = $derived(filterApps(apps, query));
  const sections = $derived(groupApps(filtered));
  const typed = $derived(query.trim() !== '');
  const line = $derived(emptyLine(query));
  const lazy = $derived(layout === 'shelf');
</script>

{#if filtered.length === 0}
  {#if line}
    <p class="empty">{line}</p>
  {/if}
{:else}
  <div
    class="groups"
    class:flat={grouping === 'one-list'}
    id={typed ? 'app-listbox' : undefined}
    role={typed ? 'listbox' : undefined}
    aria-label={typed ? 'Matching apps' : undefined}
  >
    {#each sections as section (section.group)}
      <section role={typed ? 'group' : undefined} aria-label={section.label}>
        <h2 class="group">{section.label}</h2>
        <div class="apps">
          {#each section.apps as app (app.id)}
            <AppItem
              {app}
              status={statuses[app.id]}
              target={typed && app.id === targetId}
              option={typed}
              {lazy}
            />
          {/each}
        </div>
      </section>
    {/each}
  </div>
{/if}
