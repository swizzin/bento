<script lang="ts">
  import { onMount } from 'svelte';
  import type { App, AppStatus, Apps, Me, Notice, StatusSnapshot } from '#lib/api.gen';
  import { filterApps, moveTarget, pageOrder } from '#lib/apps';
  import { prefs, system, watchSystem } from '#lib/store.svelte';
  import type { StatusMap } from '#lib/status';
  import { mastheadLine, problemCount } from '#lib/status';
  import { mayReload, signedOut } from '#lib/session';
  import { applyPalette, isDark, paletteFor, resolveTheme } from '#lib/themes';
  import AppList from '#lib/ui/AppList.svelte';
  import GusPanel from '#lib/ui/GusPanel.svelte';
  import NoticeBanner from '#lib/ui/NoticeBanner.svelte';
  import SettingsSheet from '#lib/ui/SettingsSheet.svelte';
  import Wordmark from '#lib/ui/Wordmark.svelte';

  let mode = $state<'loading' | 'ready' | 'error'>('loading');
  let host = $state('');
  let s5n = $state<string | undefined>(undefined);
  let boxTheme = $state<string | undefined>(undefined);
  let apps = $state<App[]>([]);
  let me = $state<Me | null>(null);
  let statuses = $state<StatusMap>({});
  let notices = $state<Notice[]>([]);
  let query = $state('');
  let target = $state(0);
  let fill = $state<'waiting' | 'sweep' | 'instant'>('waiting');
  let fillTimer: ReturnType<typeof setTimeout> | undefined;
  let settingsOpen = $state(false);
  let filterInput = $state<HTMLInputElement | null>(null);
  let stream: EventSource | null = null;

  const filtered = $derived(filterApps(apps, query));
  const matches = $derived(pageOrder(filtered));
  const typing = $derived(query.trim() !== '');
  const targetApp = $derived(typing ? matches[Math.min(target, matches.length - 1)] : undefined);
  const summary = $derived(
    mastheadLine(apps, statuses, query.trim() ? filtered.length : null, notices.length)
  );
  const wrong = $derived(notices.length > 0 || problemCount(apps, statuses) > 0);
  const choice = $derived(resolveTheme(prefs.theme, boxTheme));
  const dark = $derived(
    choice.side ? choice.side === 'dark' : isDark(prefs.appearance, system.dark)
  );

  $effect(() => {
    applyPalette(document.documentElement, paletteFor(choice.name, dark), dark);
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
      notices = snapshot.notices ?? [];
      if (fill === 'waiting') {
        clearTimeout(fillTimer);
        fill = 'sweep';
      }
    });
    source.addEventListener('change', (event) => {
      const change = JSON.parse((event as MessageEvent<string>).data) as AppStatus;
      statuses = { ...statuses, [change.id]: change };
    });
    // The full list every time box's open notices change; box is the one that
    // clears one, so the banner holds no state of its own beyond the toggle.
    source.addEventListener('notices', (event) => {
      const next = JSON.parse((event as MessageEvent<string>).data) as { notices: Notice[] };
      notices = next.notices ?? [];
    });
    stream = source;
  }

  async function load(): Promise<void> {
    stream?.close();
    stream = null;
    mode = 'loading';
    notices = [];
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
      boxTheme = payload.theme;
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

  function onFilterInput(): void {
    target = 0;
  }

  function onFilterKey(event: KeyboardEvent): void {
    const active = typing && matches.length > 0;
    if (event.key === 'Enter') {
      if (active && targetApp) {
        event.preventDefault();
        location.assign(targetApp.href);
      }
    } else if (event.key === 'Escape') {
      query = '';
      target = 0;
      filterInput?.blur();
    } else if (
      event.key === 'ArrowDown' ||
      (prefs.layout === 'shelf' && event.key === 'ArrowRight')
    ) {
      if (!active) return;
      event.preventDefault();
      target = moveTarget(Math.min(target, matches.length - 1), 1, matches.length);
    } else if (event.key === 'ArrowUp' || (prefs.layout === 'shelf' && event.key === 'ArrowLeft')) {
      if (!active) return;
      event.preventDefault();
      target = moveTarget(Math.min(target, matches.length - 1), -1, matches.length);
    }
  }

  onMount(() => {
    void load();
    const stopWatching = watchSystem();

    const still =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) {
      fill = 'instant';
    } else {
      fillTimer = setTimeout(() => {
        if (fill === 'waiting') fill = 'instant';
      }, 3000);
    }

    const onKey = (event: KeyboardEvent) => {
      if (settingsOpen) return;
      const node = event.target;
      if (
        node instanceof HTMLElement &&
        node.closest('input, select, textarea, [contenteditable="true"]')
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
      clearTimeout(fillTimer);
      document.removeEventListener('keydown', onKey);
      stream?.close();
    };
  });
</script>

<div class="wrap">
  <header class="mast">
    <div class="ident">
      <Wordmark state={fill} />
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
            oninput={onFilterInput}
            onkeydown={onFilterKey}
            type="search"
            placeholder="open an app"
            autocomplete="off"
            spellcheck="false"
            aria-label="Find an app"
            aria-autocomplete="list"
            aria-controls={typing ? 'app-listbox' : undefined}
            aria-activedescendant={targetApp ? `app-${targetApp.id}` : undefined}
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

  {#if mode === 'ready'}
    <NoticeBanner {notices} />
  {/if}

  <main id="main" aria-label="Your apps" aria-busy={mode === 'loading'}>
    {#if mode === 'error'}
      <GusPanel
        pose="worried"
        text="Can't reach your box."
        action={{ label: 'try again', run: load }}
      />
    {:else if mode === 'ready' && apps.length === 0}
      <GusPanel pose="asleep" text="No apps yet." />
    {:else if mode === 'ready'}
      <AppList
        {apps}
        {query}
        grouping={prefs.grouping}
        layout={prefs.layout}
        {statuses}
        targetId={targetApp?.id ?? null}
      />
    {/if}
  </main>
</div>

<SettingsSheet bind:open={settingsOpen} {me} {s5n} {boxTheme} />
