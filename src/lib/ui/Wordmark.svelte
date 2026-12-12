<script lang="ts">
  import { MARK_HEIGHT, MARK_WIDTH, PIECE, PIECES, columnOf, fillDelay } from '#lib/wordmark';

  let { state = 'waiting' }: { state?: 'waiting' | 'sweep' | 'instant' } = $props();

  const lit = PIECES.filter((piece) => piece.lit);
  const unlit = PIECES.filter((piece) => !piece.lit);
</script>

<svg
  class="mark"
  class:instant={state === 'instant'}
  viewBox={`0 0 ${MARK_WIDTH} ${MARK_HEIGHT}`}
  role="img"
  aria-label="s5n"
  xmlns="http://www.w3.org/2000/svg"
>
  <g fill="currentColor" opacity="0.09">
    {#each unlit as piece, index (index)}
      <rect x={piece.x} y={piece.y} width={PIECE} height={PIECE} rx="1" />
    {/each}
  </g>
  <g fill="currentColor">
    {#each lit as piece, index (index)}
      <rect
        class="fill"
        class:on={state !== 'waiting'}
        x={piece.x}
        y={piece.y}
        width={PIECE}
        height={PIECE}
        rx="1"
        style={`transition-delay: ${fillDelay(columnOf(piece))}ms`}
      />
    {/each}
  </g>
</svg>
