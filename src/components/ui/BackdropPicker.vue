<template>
  <!-- Comparison tool, not interface: development server only (`import.meta.env.DEV`), and gone
       from any build. Backdrops are grouped by provenance. -->
  <div class="backdrop-picker">
    <div v-for="group in BACKDROPS" :key="group.family" class="backdrop-picker__group">
      <span v-if="group.family" class="backdrop-picker__title">{{ group.family }}</span>
      <button
        v-for="b in group.entries"
        :key="b.key"
        type="button"
        class="backdrop-picker__choice"
        :class="{ 'backdrop-picker__choice--active': backdrop === b.key }"
        :aria-pressed="backdrop === b.key"
        :title="credit(b.key)"
        @click="backdrop = b.key"
      >
        {{ b.name }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { BACKDROPS, PLATES } from '@/components/ui/backdrops'
import { selectedBackdrop as backdrop } from '@/composables/useBackdrop'

/** The tooltip carries the full credit: this is where one checks what is on screen. */
const credit = (key) => {
  const p = PLATES[key]
  return p ? `${p.title} — ${p.author} (notice ${p.notice}), ${p.date}. ${p.holding}` : null
}
</script>
