<script lang="ts">
  import { onMount } from 'svelte';
  import type { App, AppStatus, Apps, Me, StatusSnapshot } from '#lib/api.gen';
  import { filterApps } from '#lib/apps';
  import { prefs, system, watchSystem } from '#lib/store.svelte';
  import type { StatusMap } from '#lib/status';
  import { problemCount, summaryLine } from '#lib/status';
  import { mayReload, signedOut } from '#lib/session';
  import { applyPalette, isDark, paletteFor } from '#lib/themes';
  import AppList from '#lib/ui/AppList.svelte';
  import GusPanel from '#lib/ui/GusPanel.svelte';
  import SettingsSheet from '#lib/ui/SettingsSheet.svelte';
  import Wordmark from '#lib/ui/Wordmark.svelte';

  let mode = $state<'loading' | 'ready' | 'error'>('loading');
  let host = $state('');
  let s5n = $state<string | undefined>(undefined);
  let apps = $state<App[]>([]);
  let me = $state<Me | null>(null);
  let statuses = $state<StatusMap>({});
  let query = $state('');
  let settingsOpen = $state(false);
  let filterInput = $state<HTMLInputElement | null>(null);
  let stream: EventSource | null = null;

  const filtered = $derived(filterApps(apps, query));
  const summary = $derived(summaryLine(apps, statuses));
  const wrong = $derived(problemCount(apps, statuses) > 0);
  const dark = $derived(isDark(prefs.appearance, system.dark));

  $effect(() => {
    applyPalette(document.documentElement, paletteFor(prefs.theme, dark), dark);
  });

  $effect(() => {
    document.body.dataset.layout = prefs.layout;
  });

  function openStream(): void {
    stream?.close();
    const source = new EventSource('/api/box/v1/status');
    source.addEventListener('snapshot', (event) => {
      const snapshot = JSON.parse((event as MessageEvent<string>).data) as StatusSnapshot;
      statuses = Object.fromEntries(snapshot.apps.map((status) => [status.id, status]));
    });
    source.addEventListener('change', (event) => {
      const change = JSON.parse((event as MessageEvent<string>).data) as AppStatus;
      statuses = { ...statuses, [change.id]: change };
    });
    stream = source;
  }

  async function load(): Promise<void> {
    stream?.close();
    stream = null;
    mode = 'loading';
    try {
      const [appsResponse, meResponse] = await Promise.all([
        fetch('/api/box/v1/apps', { credentials: 'same-origin', redirect: 'manual' }),
        fetch('/api/box/v1/me', { credentials: 'same-origin', redirect: 'manual' })
      ]);
      if (signedOut(appsResponse) && mayReload(Date.now(), sessionStore())) {
        location.reload();
        return;
      }
      if (!appsResponse.ok) throw new Error(`the box API answered ${appsResponse.status}`);
      const payload = (await appsResponse.json()) as Apps;
      me = meResponse.ok ? ((await meResponse.json()) as Me) : null;
      host = payload.host;
      s5n = payload.s5n;
      apps = payload.apps;
      mode = 'ready';
      openStream();
    } catch {
      mode = 'error';
    }
  }

  function sessionStore(): Storage | null {
    try {
      return sessionStorage;
    } catch {
      return null;
    }
  }

  function focusFilter(): void {
    filterInput?.focus();
  }

  function onFilterKey(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      const [hit] = filtered;
      if (hit) location.assign(hit.href);
    } else if (event.key === 'Escape') {
      query = '';
      filterInput?.blur();
    }
  }

  onMount(() => {
    void load();
    const stopWatching = watchSystem();

    const onKey = (event: KeyboardEvent) => {
      if (settingsOpen) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest('input, select, textarea, [contenteditable="true"]')
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === '/') {
        event.preventDefault();
        focusFilter();
      } else if (event.key.length === 1 && /\S/.test(event.key)) {
        focusFilter();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      stopWatching();
      document.removeEventListener('keydown', onKey);
      stream?.close();
    };
  });
</script>

<div class="wrap">
  <header class="mast">
    <div class="ident">
      <Wordmark />
      {#if host}
        <div>
          <div class="host">{host}</div>
          {#if summary}
            <div class="summary" class:bad={wrong}>{summary}</div>
          {/if}
        </div>
      {/if}
    </div>

    {#if mode === 'ready'}
      <div class="tools">
        <label class="find">
          <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6" />
            <path
              d="M11 11l3.5 3.5"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
          <input
            bind:this={filterInput}
            bind:value={query}
            onkeydown={onFilterKey}
            type="search"
            placeholder="open an app"
            autocomplete="off"
            spellcheck="false"
            aria-label="Find an app"
          />
          <kbd>/</kbd>
        </label>
        <button
          type="button"
          class="iconbtn"
          aria-label="Settings"
          aria-expanded={settingsOpen}
          aria-controls="settings"
          onclick={() => (settingsOpen = true)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              d="M4 7h10M18 7h2M4 17h4M12 17h8"
            />
            <circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="1.7" />
            <circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="1.7" />
          </svg>
        </button>
      </div>
    {/if}
  </header>

  <main id="main" aria-label="Your apps" aria-busy={mode === 'loading'}>
    {#if mode === 'error'}
      <GusPanel pose="worried" text="Can't reach box." action={{ label: 'try again', run: load }} />
    {:else if mode === 'ready' && apps.length === 0}
      <GusPanel pose="asleep" text="No apps yet." />
    {:else if mode === 'ready'}
      <AppList {apps} {query} grouping={prefs.grouping} layout={prefs.layout} {statuses} />
    {/if}
  </main>
</div>

<SettingsSheet bind:open={settingsOpen} {me} {s5n} />
