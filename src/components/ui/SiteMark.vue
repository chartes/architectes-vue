<template>
  <span class="monogram" role="img" :aria-label="label">
    <DrawnLetter
      v-for="(letter, i) in MONOGRAM"
      :key="i"
      :letter="letter"
      :construction-width="constructionWidth"
      :construction-opacity="constructionOpacity"
    />
  </span>
</template>

<script setup>
import DrawnLetter from '@/components/ui/DrawnLetter.vue'
import { MONOGRAM } from '@/components/ui/letters'

/**
 * The site monogram: R·A·D as white shapes with straight edges, each sitting on the extension of
 * its own sides — letter and construction lines in the same ink, told apart by weight only.
 */
defineProps({
  label: { type: String, default: 'Répertoire des architectes diocésains' },
  constructionWidth: { type: Number, default: 0.8 },
  constructionOpacity: { type: Number, default: 1 }
})
</script>
