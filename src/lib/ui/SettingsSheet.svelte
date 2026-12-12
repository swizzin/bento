<script lang="ts">
  import type { Me } from '#lib/api.gen';
  import {
    prefs,
    setAppearance,
    setGrouping,
    setLayout,
    setTheme,
    system
  } from '#lib/store.svelte';
  import type { Appearance } from '#lib/themes';
  import { isDark, paletteFor, THEMES } from '#lib/themes';
  import { releaseLabel } from '#lib/meta';

  let {
    open = $bindable(false),
    me,
    s5n
  }: { open?: boolean; me: Me | null; s5n?: string } = $props();

  let dialog = $state<HTMLDialogElement | null>(null);

  const release = $derived(releaseLabel(s5n));

  const dark = $derived(isDark(prefs.appearance, system.dark));

  const layouts = [
    { value: 'list', label: 'list' },
    { value: 'shelf', label: 'shelf' }
  ] as const;

  const groupings = [
    { value: 'by-job', label: 'by job' },
    { value: 'one-list', label: 'one list' }
  ] as const;

  const appearances: { value: Appearance; label: string }[] = [
    { value: 'system', label: 'system' },
    { value: 'light', label: 'light' },
    { value: 'dark', label: 'dark' }
  ];

  $effect(() => {
    const el = dialog;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  });

  $effect(() => {
    const el = dialog;
    if (!el) return;
    const onClick = (event: MouseEvent) => {
      if (event.target === el) el.close();
    };
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  });
</script>

<dialog
  bind:this={dialog}
  id="settings"
  class="sheet"
  aria-labelledby="settings-title"
  onclose={() => (open = false)}
>
  <div class="sheet-head">
    <h2 id="settings-title">Settings</h2>
    <button
      type="button"
      class="iconbtn"
      aria-label="Close settings"
      onclick={() => dialog?.close()}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M3 3l10 10M13 3L3 13"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        />
      </svg>
    </button>
  </div>

  <div class="field">
    <span class="label" id="settings-layout">Layout</span>
    <div class="seg wide" role="group" aria-labelledby="settings-layout">
      {#each layouts as option (option.value)}
        <button
          type="button"
          aria-pressed={prefs.layout === option.value}
          onclick={() => setLayout(option.value)}
        >
          {option.label}
        </button>
      {/each}
    </div>
    <p class="hint">Remembered on this device.</p>
  </div>

  <div class="field">
    <span class="label" id="settings-groups">Groups</span>
    <div class="seg wide" role="group" aria-labelledby="settings-groups">
      {#each groupings as option (option.value)}
        <button
          type="button"
          aria-pressed={prefs.grouping === option.value}
          onclick={() => setGrouping(option.value)}
        >
          {option.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="field">
    <span class="label" id="settings-theme">Theme</span>
    <div class="swatches" role="radiogroup" aria-labelledby="settings-theme">
      {#each THEMES as theme (theme.name)}
        {@const palette = paletteFor(theme.name, dark)}
        <button
          type="button"
          class="swatch"
          role="radio"
          aria-checked={prefs.theme === theme.name}
          onclick={() => setTheme(theme.name)}
        >
          <span class="chips" aria-hidden="true">
            <i style={`background: ${palette.bg}`}></i>
            <i style={`background: ${palette.fg}`}></i>
            <i style={`background: ${palette.accent}`}></i>
            <i style={`background: ${palette.muted}`}></i>
          </span>
          {theme.name}
        </button>
      {/each}
    </div>
  </div>

  <div class="field">
    <span class="label" id="settings-appearance">Appearance</span>
    <div class="seg wide" role="group" aria-labelledby="settings-appearance">
      {#each appearances as option (option.value)}
        <button
          type="button"
          aria-pressed={prefs.appearance === option.value}
          onclick={() => setAppearance(option.value)}
        >
          {option.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="sheet-foot">
    {#if me}
      <span>signed in as <b>{me.user}</b></span>
    {/if}
    {#if release}
      <span class="release">{release}</span>
    {/if}
    {#if me}
      <a href={me.logout} data-sveltekit-reload>sign out</a>
    {/if}
  </div>
</dialog>
