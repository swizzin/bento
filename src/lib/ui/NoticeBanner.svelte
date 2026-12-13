<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { Notice } from '#lib/api.gen';
  import { hiddenCount, shownNotices, sinceLabel } from '#lib/notices';

  let { notices }: { notices: Notice[] } = $props();

  // A clipboard write needs a secure context, so the button only exists where
  // the browser offers one at all.
  const canCopy = typeof navigator !== 'undefined' && Boolean(navigator.clipboard);

  let expanded = $state(false);
  let copied = $state<string | null>(null);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  const shown = $derived(shownNotices(notices, expanded));
  const hidden = $derived(hiddenCount(notices, expanded));

  async function copy(notice: Notice): Promise<void> {
    if (!notice.command || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(notice.command);
    } catch {
      // The clipboard refused; the command is still on screen to select.
      return;
    }
    copied = notice.id;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => (copied = null), 1500);
  }

  onDestroy(() => clearTimeout(copyTimer));
</script>

{#if notices.length > 0}
  <section class="banner" aria-label="From box">
    <div class="rows" role="status" aria-live="polite">
      {#each shown as notice (notice.id)}
        {@const since = sinceLabel(notice.since)}
        <div class="notice">
          <span class="flag" aria-hidden="true"></span>
          <div class="line">
            <span class="sentence">{notice.text}</span>
            {#if since || notice.command}
              <span class="meta">
                {#if since}
                  <span class="since">{since}</span>
                {/if}
                {#if notice.command}
                  <span class="cmd">
                    <code>{notice.command}</code>
                    {#if canCopy}
                      <button
                        type="button"
                        onclick={() => copy(notice)}
                        aria-label="Copy {notice.command}"
                      >
                        {copied === notice.id ? 'Copied' : 'copy'}
                      </button>
                    {/if}
                  </span>
                {/if}
              </span>
            {/if}
          </div>
        </div>
      {/each}
    </div>
    {#if hidden > 0}
      <button class="linkbtn" type="button" onclick={() => (expanded = true)}>
        {hidden} more
      </button>
    {:else if expanded}
      <button class="linkbtn" type="button" onclick={() => (expanded = false)}>show less</button>
    {/if}
  </section>
{/if}
