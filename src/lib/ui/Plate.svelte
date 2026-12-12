<script lang="ts">
  import { initial } from '#lib/apps';

  let { title }: { title: string } = $props();
</script>

<span class="plate" aria-hidden="true">{initial(title)}</span>
