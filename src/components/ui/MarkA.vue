<template>
  <svg class="mark-a" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <circle class="mark-a__disc" cx="32" cy="32" r="32" />
    <g :transform="FRAMING" fill="currentColor">
      <path :d="A.compass.d" />
      <path
        v-for="(detail, i) in A.compass.details"
        :key="i"
        :d="detail"
        fill="none"
        stroke="currentColor"
        :stroke-width="A.compass.stroke"
        stroke-linecap="round"
      />
    </g>
  </svg>
</template>

<script setup>
import { A } from '@/components/ui/letters'

/**
 * The architect mark used in the table and the facets: the compass A — the favicon drawing —
 * inside a round disc. Colours come from the stylesheet: the letter takes `--mark` through
 * currentColor, the disc `--pastille`.
 *
 * The drawing, arc included, fits a 50.5 by 44 box centred on (22, 23); scaled by 0.9 it sits
 * inside a radius-32 disc. Redrawing either shape means redoing that calculation.
 */
const FRAMING = 'translate(32 32) scale(0.9) translate(-22 -23)'
</script>
