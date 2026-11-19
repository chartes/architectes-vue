<template>
  <p v-if="loading" class="status">Chargement…</p>
  <p v-else-if="error" class="status status--error">{{ error }}</p>
  <p v-else-if="empty" class="status status--empty">{{ emptyLabel }}</p>
</template>

<script setup>
defineProps({
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  empty: { type: Boolean, default: false },
  emptyLabel: { type: String, default: 'Aucun résultat.' }
})
</script>
