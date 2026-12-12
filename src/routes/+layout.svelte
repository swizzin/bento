<script lang="ts">
  import '@fontsource/fira-sans/latin-400.css';
  import '@fontsource/fira-sans/latin-500.css';
  import '@fontsource/fira-sans/latin-600.css';
  import '@fontsource/fira-code/latin-400.css';
  import '@fontsource/fira-code/latin-500.css';
  import '../app.css';

  let { children } = $props();
</script>

{@render children()}
