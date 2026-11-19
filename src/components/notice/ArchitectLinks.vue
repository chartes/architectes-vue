<template>
  <span v-if="inline">
    <template v-for="(a, i) in architects" :key="a.id">
      <router-link :to="link(a)">{{ a.name }}</router-link><template v-if="i < architects.length - 1"> ; </template>
    </template>
  </span>
  <template v-else>
    <template v-for="(a, i) in architects" :key="a.id">
      <router-link :to="link(a)">{{ a.name }}</router-link><template v-if="i < architects.length - 1"> ; </template>
    </template>
  </template>
</template>

<script setup>
const props = defineProps({
  architects: { type: Array, default: () => [] },
  inline: { type: Boolean, default: false },
  /** search term passed on to the notice, which highlights it */
  query: { type: String, default: '' }
})

/** Everyone is addressed by database id, architects included. */
const link = (a) => ({
  name: 'person',
  params: { id: String(a.id) },
  query: props.query ? { q: props.query } : {}
})
</script>
