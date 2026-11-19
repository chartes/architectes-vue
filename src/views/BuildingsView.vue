<template>
  <h1>
    Index des édifices
    <span v-if="total" class="count">({{ countLabel(total, 'édifice') }})</span>
  </h1>

  <div class="toolbar">
    <div class="field">
      <label for="q-bat">Commune, type ou nom</label>
      <input id="q-bat" v-model.trim="state.q" type="search" autocomplete="off" />
    </div>
    <div class="field">
      <label for="commune">Commune</label>
      <select id="commune" v-model="state.town">
        <option value="">toutes</option>
        <option v-for="t in towns" :key="t.value" :value="t.value">{{ t.value }} ({{ t.total }})</option>
      </select>
    </div>
    <div class="field">
      <label for="type">Type</label>
      <select id="type" v-model="state.type">
        <option value="">tous</option>
        <option v-for="t in types" :key="t.value" :value="t.value">{{ t.value }} ({{ t.total }})</option>
      </select>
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
        <!-- arrow always rendered, hidden when not sorting: see ResultTable.vue -->
        <th
          v-for="col in COLUMNS"
          :key="col.key"
          class="sortable"
          :aria-sort="state.sort === col.key ? (state.order === 'asc' ? 'ascending' : 'descending') : 'none'"
          @click="sortBy(col.key)"
        >
          {{ col.label }}
          <span
            class="arrow"
            :class="{ 'arrow--mute': state.sort !== col.key }"
            aria-hidden="true"
            >{{ state.sort === col.key && state.order === 'desc' ? '▼' : '▲' }}</span
          >
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="b in items" :key="b.id">
        <td>{{ b.town }}</td>
        <td>{{ b.type }}</td>
        <td>{{ b.placename }}</td>
        <td><ArchitectLinks :architects="b.architects" />.</td>
        <td class="number">{{ b.total_architects }}</td>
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
import { countLabel, formatNumber } from '@/composables/useFormat'
import { errorMessage } from '@/api/client'
import { getBuildingTowns, getBuildingTypes, getBuildings } from '@/api/directory'
import { useIndexState } from '@/composables/useIndexState'

/** Columns and their sort keys, as in the sortable table of the original site. */
const COLUMNS = [
  { key: 'town', label: 'commune' },
  { key: 'type', label: 'type' },
  { key: 'placename', label: 'nom' },
  { key: 'architects', label: 'architectes' },
  { key: 'architects', label: 'n' }
]

const state = reactive({ q: '', town: '', type: '', sort: 'town', order: 'asc', page: 1 })
const items = ref([])
const towns = ref([])
const types = ref([])
const total = ref(0)
const pages = ref(1)
const loading = ref(true)
const error = ref('')

const { restore } = useIndexState('buildings', state, {
  keys: ['q', 'town', 'type', 'sort', 'order', 'page']
})

const shownLabel = computed(() =>
  total.value ? `${formatNumber(items.value.length)} affiché(s) sur ${formatNumber(total.value)}` : ''
)

let token = 0
const load = async () => {
  const mine = ++token
  loading.value = true
  error.value = ''
  try {
    const page = await getBuildings({
      q: state.q, town: state.town, type: state.type, sort: state.sort, order: state.order, page: state.page
    })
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

/** A click on the header sorts; a second one reverses. */
const sortBy = (key) => {
  if (state.sort === key) {
    state.order = state.order === 'asc' ? 'desc' : 'asc'
  } else {
    state.sort = key
    state.order = key === 'architects' ? 'desc' : 'asc'
  }
}

const reset = () => {
  state.q = ''
  state.town = ''
  state.type = ''
  state.sort = 'town'
  state.order = 'asc'
  state.page = 1
}

watch(() => [state.q, state.town, state.type, state.sort, state.order].join('\u0000'), () => { state.page = 1 })
watch(() => [state.q, state.town, state.type, state.sort, state.order, state.page].join('\u0000'), load)

/**
 * Both selects count within the current selection: the types under the chosen town, the towns
 * under the chosen type. Neither filters on itself, otherwise it would hold a single value and
 * no other could be picked. A selected value is put back when the context has dropped it, so
 * the select never looks empty while its filter is active.
 */
const keepChoice = (list, chosen) =>
  !chosen || list.some((v) => v.value === chosen)
    ? list
    : [{ value: chosen, total: 0 }, ...liste]

const loadLists = async () => {
  try {
    const [t, ty] = await Promise.all([
      getBuildingTowns({ search: state.q, type: state.type }),
      getBuildingTypes({ search: state.q, town: state.town })
    ])
    towns.value = keepChoice(t, state.town)
    types.value = keepChoice(ty, state.type)
  } catch (e) {
    /* les listes déroulantes sont un confort : la recherche libre reste disponible */
  }
}

watch(() => [state.q, state.town, state.type].join('\u0000'), loadLists)

onMounted(() => {
  restore()
  load()
  loadLists()
})
</script>
