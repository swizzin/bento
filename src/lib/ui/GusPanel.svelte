<script lang="ts">
  let {
    pose,
    text,
    action
  }: {
    pose: 'worried' | 'asleep';
    text: string;
    action?: { label: string; run: () => void };
  } = $props();

  const src = $derived(pose === 'worried' ? '/gus/gus-worried.svg' : '/gus/gus-asleep.svg');
</script>

<div class="gus">
  <img {src} alt="" width="108" />
  <p>{text}</p>
  {#if action}
    <button type="button" class="btn" onclick={action.run}>{action.label}</button>
  {/if}
</div>
