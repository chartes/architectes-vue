<template>
  <MarkA v-if="isArchitect" class="entity-mark entity-mark--architect" />
  <!-- A cited person carries no mark: the absence is the information. The indent is kept in the
       table so the column keeps its left edge, and dropped in the facets, where labels align on
       the checkmark. -->
  <span v-else-if="indent" class="entity-mark entity-mark--empty" aria-hidden="true" />
  <span v-if="labelled && isArchitect" class="sr-only">Architecte : </span>
</template>

<script setup>
import { computed } from 'vue'

import MarkA from '@/components/ui/MarkA.vue'

/** Quality mark before a name: the monogram A, for architects only. */
const props = defineProps({
  type: { type: String, default: 'architect' },
  /** false where the label follows in plain text, as in the facets */
  labelled: { type: Boolean, default: true },
  /** false where a missing mark must not reserve space */
  indent: { type: Boolean, default: true }
})

const isArchitect = computed(() => props.type === 'architect')
</script>
