<script lang="ts">
  import type { App, AppStatus } from '#lib/api.gen';
  import { whereText } from '#lib/apps';
  import { noteFor } from '#lib/status';
  import Plate from './Plate.svelte';

  let {
    app,
    status,
    target = false,
    option = false,
    lazy = false
  }: {
    app: App;
    status: AppStatus | undefined;
    target?: boolean;
    option?: boolean;
    lazy?: boolean;
  } = $props();

  const note = $derived(noteFor(status));
</script>

<a
  class="app"
  class:down={note?.kind === 'down'}
  class:starting={note?.kind === 'starting'}
  class:target
  href={app.href}
  id={option ? `app-${app.id}` : undefined}
  role={option ? 'option' : undefined}
  aria-selected={option ? target : undefined}
  data-sveltekit-reload
  aria-label={note ? `${app.title}, ${note.text}` : undefined}
  title={note?.text}
>
  <Plate {app} {lazy} />
  <span class="titles">
    <span class="name">{app.title}</span>
    {#if app.version}
      <span class="version">{app.version}</span>
    {/if}
  </span>
  {#if note}
    <span class="state">
      <span class="dot" aria-hidden="true"></span>
      <span class="note">
        <span class="long">{note.text}</span><span class="short">{note.short}</span>
      </span>
    </span>
  {:else}
    <span class="where">{whereText(app.href)}</span>
  {/if}
  {#if target && !lazy}
    <span class="enter" aria-hidden="true">↵</span>
  {/if}
</a>
