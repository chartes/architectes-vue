<template>
  <h1>
    Index de lieux
    <span v-if="total" class="count">({{ formatNumber(total) }} lieux)</span>
  </h1>
  <p class="lede">
    Lieux relevés dans les notices : communes, édifices, lieux de naissance et de formation. Cet
    index, resté masqué dans l’édition d’origine, double l’index des bâtiments du côté des lieux
    cités par le texte.
  </p>

  <div class="toolbar">
    <div class="field">
      <label for="q-lieu">Commune, type ou nom d’édifice</label>
      <input id="q-lieu" v-model.trim="state.q" type="search" autocomplete="off" />
    </div>
    <button type="button" @click="reset">Effacer</button>
    <span class="total">{{ shownLabel }}</span>
  </div>

  <!-- "Chargement…" only when there is nothing to show: sorting or filtering keeps the list
       in sight, and inserting a line would make it jump. -->
  <StateMessage
    :loading="loading && !items.length"
    :error="error"
    :empty="!loading && !error && !items.length"
  />

  <table v-if="items.length" class="index">
    <thead>
      <tr>
        <th>commune</th>
        <th>type</th>
        <th>nom</th>
        <th>architectes</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="p in items" :key="p.id">
        <td>{{ p.town }}</td>
        <td>{{ p.type }}</td>
        <td>{{ p.building_name }}</td>
        <td><ArchitectLinks :architects="p.architects" />.</td>
      </tr>
    </tbody>
  </table>

  <PaginationBar v-model:page="state.page" :pages="pages" :total="total" />
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'

import ArchitectLinks from '@/components/notice/ArchitectLinks.vue'
import PaginationBar from '@/components/index/PaginationBar.vue'
import StateMessage from '@/components/ui/StateMessage.vue'
import { formatNumber } from '@/composables/useFormat'
import { errorMessage } from '@/api/client'
import { getPlaces } from '@/api/directory'
import { useIndexState } from '@/composables/useIndexState'

const state = reactive({ q: '', page: 1 })
const items = ref([])
const total = ref(0)
const pages = ref(1)
const loading = ref(true)
const error = ref('')

const { restore } = useIndexState('places', state, { keys: ['q', 'page'] })

const shownLabel = computed(() =>
  total.value ? `${formatNumber(items.value.length)} affiché(s) sur ${formatNumber(total.value)}` : ''
)

let token = 0
const load = async () => {
  const mine = ++token
  loading.value = true
  error.value = ''
  try {
    const page = await getPlaces({ q: state.q, page: state.page })
    if (mine !== token) return
    items.value = page.items || []
    total.value = page.total || 0
    pages.value = page.pages || 1
  } catch (e) {
    if (mine !== token) return
    error.value = errorMessage(e)
    items.value = []
  } finally {
    if (mine === token) loading.value = false
  }
}

const reset = () => {
  state.q = ''
  state.page = 1
}

watch(() => state.q, () => { state.page = 1 })
watch(() => [state.q, state.page].join('\u0000'), load)

onMounted(() => {
  restore()
  load()
})
</script>
