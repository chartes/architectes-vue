<template>
  <div v-if="pages > 1" class="pagination">
    <button type="button" :disabled="page <= 1" @click="goTo(1)">« Début</button>
    <button type="button" :disabled="page <= 1" @click="goTo(page - 1)">‹ Précédent</button>
    <span>page {{ page }} sur {{ pages }}</span>
    <button type="button" :disabled="page >= pages" @click="goTo(page + 1)">Suivant ›</button>
    <button type="button" :disabled="page >= pages" @click="goTo(pages)">Fin »</button>
    <span v-if="total">{{ countLabel(total, 'entrée') }}</span>
  </div>
</template>

<script setup>
import { countLabel } from '@/composables/useFormat'

const props = defineProps({
  page: { type: Number, default: 1 },
  pages: { type: Number, default: 1 },
  total: { type: Number, default: 0 }
})
const emit = defineEmits(['update:page'])

const goTo = (n) => {
  const target = Math.min(Math.max(1, n), props.pages)
  if (target !== props.page) emit('update:page', target)
}
</script>
