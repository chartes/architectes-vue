<template>
  <nav class="breadcrumb" aria-label="Fil d'Ariane">
    <span><a :href="encUrl" target="_blank" rel="noopener">École nationale des chartes</a></span>
    <span><a :href="elecUrl" target="_blank" rel="noopener">ELEC</a></span>
    <span><router-link :to="{ name: 'home' }">Architectes diocésains</router-link></span>
    <span v-if="current">{{ current }}</span>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

const route = useRoute()
const store = useStore()
const encUrl = computed(() => store.state.encUrl)
const elecUrl = computed(() => store.state.elecUrl)

/** Last link: the page title, or the name of the open notice. */
const current = computed(() => {
  if (route.name === 'home') return 'Accueil'
  return route.meta?.title || store.state.breadcrumb || ''
})
</script>
