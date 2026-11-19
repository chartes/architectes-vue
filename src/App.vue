<template>
  <div class="page">
    <!-- backdrop, under the whole page -->
    <BackdropLayer :variant="backdrop" />
    <AppHeader />
    <BreadCrumb />
    <div class="container">
      <main class="article" :class="{ 'article--bare': isPlate }">
        <router-view />
      </main>
    </div>
    <AppFooter />
    <BackdropPicker v-if="dev" />
  </div>
</template>

<script setup>
import { computed } from 'vue'

import AppHeader from '@/components/ui/AppHeader.vue'
import AppFooter from '@/components/ui/AppFooter.vue'
import BreadCrumb from '@/components/ui/BreadCrumb.vue'
import BackdropLayer from '@/components/ui/BackdropLayer.vue'
import BackdropPicker from '@/components/ui/BackdropPicker.vue'
import { PLATES } from '@/components/ui/backdrops'
import { selectedBackdrop as backdrop } from '@/composables/useBackdrop'

const dev = import.meta.env.DEV
// Under a plate, the page drops its white card so the sheet itself carries the text.
const isPlate = computed(() => backdrop.value in PLATES)
</script>
