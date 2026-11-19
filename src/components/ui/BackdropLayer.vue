<template>
  <div
    v-if="variant !== 'aucun'"
    class="backdrop"
    :class="`fond--${variant}`"
    :style="plate && plate.dip ? { '--dip': plate.dip } : null"
    aria-hidden="true"
  >
    <!-- The grid: described once, repeated in screen units, so its step never changes. -->
    <svg
      v-if="variant === 'planche'"
      class="backdrop__drawing backdrop__drawing--grid"
      focusable="false"
    >
      <defs>
        <pattern
          :id="patternId"
          :width="draftingGrid.block"
          :height="draftingGrid.block"
          patternUnits="userSpaceOnUse"
        >
          <g class="backdrop__faint" fill="none" stroke="currentColor" stroke-width="1">
            <path v-for="(d, i) in draftingGrid.subdivisions" :key="`s${i}`" :d="d" />
          </g>
          <g class="backdrop__strong" fill="none" stroke="currentColor" stroke-width="1">
            <path v-for="(d, i) in draftingGrid.courses" :key="`a${i}`" :d="d" />
            <path v-for="(d, i) in draftingGrid.crossMarks" :key="`r${i}`" :d="d" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" :fill="`url(#${patternId})`" />
    </svg>

    <!-- An archival plate, set as a watermark. It is already pale: only framing and strength are
         set here. -->
    <div
      v-if="plate"
      class="backdrop__plate"
      :style="{
        backgroundImage: `url(${plate.image})`,
        backgroundSize: plate.size || null,
        backgroundPosition: plate.position || null,
        opacity: plate.opacity || null
      }"
    />

    <!-- A figure: construction circles at the faint weight, the drawing at the strong one. -->
    <svg
      v-else-if="figure && !plate"
      class="backdrop__drawing backdrop__drawing--figure"
      :viewBox="figure.viewBox"
      preserveAspectRatio="xMidYMid meet"
      focusable="false"
    >
      <g
        fill="none"
        stroke="currentColor"
        vector-effect="non-scaling-stroke"
        shape-rendering="geometricPrecision"
      >
        <g class="backdrop__faint" stroke-width="1">
          <circle
            v-for="(c, i) in figure.circles"
            :key="`c${i}`"
            :cx="c.cx"
            :cy="c.cy"
            :r="c.r"
            vector-effect="non-scaling-stroke"
          />
          <path
            v-for="(d, i) in figure.arcs"
            :key="`r${i}`"
            :d="d"
            vector-effect="non-scaling-stroke"
          />
        </g>
        <g class="backdrop__strong" stroke-width="1.4">
          <path
            v-for="(d, i) in figure.lines"
            :key="`l${i}`"
            :d="d"
            vector-effect="non-scaling-stroke"
          />
          <!-- The points that had to be set, drawn as crosses. -->
          <template v-for="(p, i) in figure.points" :key="`p${i}`">
            <path :d="`M${p.x - 9} ${p.y} h18`" vector-effect="non-scaling-stroke" />
            <path :d="`M${p.x} ${p.y - 9} v18`" vector-effect="non-scaling-stroke" />
          </template>
        </g>
      </g>
    </svg>
  </div>
</template>

<script setup>
import { computed, useId } from 'vue'

import { ribVault, draftingGrid, PLATES, pointedArch } from '@/components/ui/backdrops'

/**
 * The page backdrop: a very pale drawing under the text.
 *
 * It covers the whole window and sits under the page through a negative z-index — `.page` being
 * a stacking context. Being fixed, it does not scroll: the page slides over it. Colours and
 * stroke weight come from the stylesheet, so a single place sets them.
 */
const props = defineProps({
  /** 'aucun' | 'planche' | 'tiers-point' | 'croisee' | one of the plate keys */
  variant: { type: String, default: 'aucun' }
})

// one id per instance: two backdrops on a page must not share a pattern id
const patternId = `trame-${useId()}`.replace(/:/g, '')

const FIGURES = { 'tiers-point': pointedArch, croisee: ribVault }
const figure = computed(() => FIGURES[props.variant] || null)
const plate = computed(() => PLATES[props.variant] || null)
</script>
