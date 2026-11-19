<template>
  <h1>
    Répertoire
    <span v-if="total" class="count">({{ totalLabel }})</span>
  </h1>

  <form class="toolbar" role="search" @submit.prevent="submit">
    <div class="field field--wide field--search">
      <!-- l'intitulé est devenu le texte d'invite ; il reste ici pour les lecteurs d'écran -->
      <label for="q-recherche" class="sr-only">Rechercher dans les notices</label>
      <input
        id="q-recherche"
        v-model.trim="input"
        type="text"
        autocomplete="off"
        placeholder="Rechercher dans les notices"
        title="Lassus, cathédrale, « architecte diocésain »…"
      />
      <!-- The cross fades rather than leaving the flow, so it stays in the page; hence it is
           taken out of the tab order and hidden from screen readers while there is nothing
           to clear. -->
      <button
        type="button"
        class="field__clear"
        :class="{ 'field__clear--visible': Boolean(input) }"
        :tabindex="input ? 0 : -1"
        :aria-hidden="!input"
        @click="clear"
      >
        <span aria-hidden="true">×</span>
        <span class="sr-only">Effacer la recherche</span>
      </button>
    </div>
    <!-- The button carries the wait, but only once the wait shows: it changes label and its
         background starts sweeping. It is never disabled — dimming it would make it vanish at
         the very moment it says something. -->
    <button
      type="submit"
      class="primary"
      :class="{ 'primary--busy': busyVisible }"
      :aria-busy="loading"
    >
      {{ busyVisible ? 'En cours' : 'Rechercher' }}
    </button>
    <button
      type="button"
      class="facets-toggle"
      :aria-expanded="facetsVisible"
      @click="facetsVisible = !facetsVisible"
    >
      {{ facetsVisible ? 'masquer les filtres' : 'afficher les filtres' }}
    </button>
  </form>

  <p v-if="unavailable" class="status status--error">{{ unavailable }}</p>

  <template v-else>
    <LetterBar v-model="state.letter" :letters="letters" />

    <div class="search" :class="{ 'search--no-facets': !facetsVisible }">
      <!-- Below 1024 px the facets become a panel over the page; this backdrop closes them on
           click and only exists at that width. -->
      <div
        v-if="facetsVisible"
        class="facets-backdrop"
        aria-hidden="true"
        @click="facetsVisible = false"
      />
      <SearchFacets
        v-if="facetsVisible"
        @close="facetsVisible = false"
        :facets="facets"
        :truncated="facetsTruncated"
        :selected="{ town: state.town, building_type: state.building_type }"
        :types="types"
        @update="applyFilter"
        @reset="resetFilters"
      />

      <div class="search__results" :aria-busy="loading">
        <!-- "Chargement…" is only announced when there is nothing to show. Sorting or paging keeps
             the table in sight; `aria-busy` carries the state and moves nothing. -->
        <StateMessage
          :loading="loading && !items.length"
          :error="error"
          :empty="!loading && !error && !items.length"
          :empty-label="emptyMessage"
        />

        <!-- The table stays on screen even with no result: it carries the filter row, and a filter
             that empties the page must be undoable where it was set. -->
        <ResultTable
          v-if="!error"
          :items="items"
          :query="state.q"
          :sort="sorting.sort"
          :order="sorting.order"
          :name="state.name"
          :town-like="state.town_like"
          @sortBy="sortBy"
          @update:name="filterColumn('name', $event)"
          @update:town-like="filterColumn('town_like', $event)"
        />

        <PaginationBar v-model:page="state.page" :pages="pages" :total="total" />
      </div>
    </div>

    <SearchPivots
      v-if="state.q"
      :query="state.q"
      :counts="facets.entity_type || []"
      :town="state.town"
      :building-type="state.building_type"
      :open="state.pivot"
      @update:open="state.pivot = $event"
    />
  </template>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'

import LetterBar from '@/components/index/LetterBar.vue'
import PaginationBar from '@/components/index/PaginationBar.vue'
import ResultTable from '@/components/search/ResultTable.vue'
import SearchFacets from '@/components/search/SearchFacets.vue'
import SearchPivots from '@/components/search/SearchPivots.vue'
import StateMessage from '@/components/ui/StateMessage.vue'
import { countLabel, formatNumber } from '@/composables/useFormat'
import { errorMessage } from '@/api/client'
import { FULLTEXT_ENABLED, searchNotices } from '@/api/directory'
import { useIndexState } from '@/composables/useIndexState'

/**
 * The directory: a table of notices, to browse or to search.
 *
 * Without a term the API returns every notice in alphabetical order; with one it ranks by
 * relevance and highlights the excerpts. The letter bar and the facets work either way. Cited
 * persons sit in the same table, under the "kind" facet, unmarked where architects carry the
 * compass A.
 *
 * The whole state goes through useIndexState and lives in the URL. `q` must be part of it: that
 * composable rewrites the URL from its own keys only, and a query left out would be wiped by the
 * first click on a facet.
 */
const state = reactive({
  q: '',
  type: 'architect',
  letter: '',
  town: '',
  building_type: '',
  // table column filters: name as a substring, town by word prefix
  name: '',
  town_like: '',
  sort: '',
  order: '',
  page: 1,
  pivot: ''
})

const input = ref('')

const items = ref([])
const facets = ref({})
const facetsTruncated = ref({})
const total = ref(0)
const pages = ref(1)
const loading = ref(false)
const error = ref('')
/** Facets open on the desktop, closed below 1024 px where they cover the page. */
const PANEL_BREAKPOINT = 1024
const facetsVisible = ref(window.innerWidth > PANEL_BREAKPOINT)

/** Escape closes the panel, like anything laid over the page. */
const onKeydown = (e) => {
  if (e.key === 'Escape' && window.innerWidth <= PANEL_BREAKPOINT) facetsVisible.value = false
}

/** Kinds asked of the API: one or both kinds of person. */
const types = computed(() => (state.type ? state.type.split(',').filter(Boolean) : ['architect']))

/** The API ranks by relevance when a term is given, alphabetically otherwise. */
const sorting = computed(() => ({
  sort: state.sort || (state.q ? 'score' : 'name'),
  order: state.order || (state.sort === 'name' || !state.q ? 'asc' : 'desc')
}))

const letters = computed(() =>
  (facets.value.initial || []).map((f) => ({ letter: f.value, total: f.total }))
)

const totalLabel = computed(() => {
  const word = types.value.length > 1 || types.value[0] === 'person' ? 'notice' : 'architecte'
  const base = countLabel(total.value, word)
  return total.value > items.value.length ? `${base}, ${formatNumber(items.value.length)} affichées` : base
})

const emptyMessage = computed(() =>
  state.q ? `Aucune notice pour « ${state.q} ».` : 'Aucune notice ne répond à ces filtres.'
)

const unavailable = computed(() =>
  FULLTEXT_ENABLED
    ? ''
    : 'Le répertoire est servi par l’index plein texte de l’API, qui n’est pas disponible '
      + '(VITE_APP_FEATURE_FULLTEXT). Les index des édifices et des lieux restent accessibles.'
)

const { restore } = useIndexState('directory', state, {
  keys: ['q', 'type', 'letter', 'town', 'building_type', 'name', 'town_like', 'sort', 'order', 'page', 'pivot']
})

const empty = () => {
  items.value = []
  total.value = 0
  pages.value = 1
}

let token = 0
const load = async () => {
  if (!FULLTEXT_ENABLED) return empty()
  const mine = ++token
  loading.value = true
  error.value = ''
  try {
    const page = await searchNotices({
      q: state.q || undefined,
      types: types.value,
      letter: state.letter,
      town: state.town,
      buildingType: state.building_type,
      name: state.name,
      townLike: state.town_like,
      sort: sorting.value.sort,
      order: sorting.value.order,
      page: state.page
    })
    if (mine !== token) return
    items.value = page.items || []
    facets.value = page.facets || {}
    facetsTruncated.value = page.facets_truncated || {}
    total.value = page.total || 0
    pages.value = page.pages || 1
  } catch (e) {
    if (mine !== token) return
    error.value = errorMessage(e)
    empty()
  } finally {
    if (mine === token) loading.value = false
  }
}

/** A column filter: back to page one, like any change of criterion. */
const filterColumn = (key, value) => {
  if (state[key] === value) return
  state[key] = value
  state.page = 1
}

/**
 * A facet click. Kind is the exception: its two values add up instead of replacing each other,
 * and removing the last one gives the table back to the architects.
 */
const applyFilter = ({ key, value }) => {
  if (key === 'type-reset') {
    state.type = 'architect'
    return
  }
  if (key === 'type') {
    const current = new Set(types.value)
    if (current.has(value)) current.delete(value)
    else current.add(value)
    state.type = [...courants].join(',') || 'architect'
    return
  }
  state[key] = value
}

const resetFilters = () => {
  state.type = 'architect'
  state.town = ''
  state.building_type = ''
  state.letter = ''
  state.pivot = ''
}

/** A click on the header sorts; a second one reverses. */
const sortBy = (key) => {
  if (sorting.value.sort === key) {
    state.sort = key
    state.order = sorting.value.order === 'asc' ? 'desc' : 'asc'
  } else {
    state.sort = key
    state.order = key === 'name' ? 'asc' : 'desc'
  }
}

/**
 * Running a search clears the filters, which belonged to the previous results. This is done here
 * and not in a watcher on state.q: restoring a shared URL also changes state.q, and a watcher
 * would then wipe the very filters that URL carries.
 */
const submit = () => {
  const q = input.value.trim()
  if (q === state.q) return load()
  resetFilters()
  state.sort = ''
  state.order = ''
  state.q = q
}

const clear = () => {
  input.value = ''
  resetFilters()
  state.sort = ''
  state.order = ''
  state.q = ''
}

/**
 * The wait only shows past a delay, and once shown it lasts a minimum: under half a second a
 * response is felt as immediate and an indicator would merely flicker, while an indicator that
 * vanishes at once reads as a glitch.
 */
const BUSY_THRESHOLD = 500
const MIN_DURATION = 300
const busyVisible = ref(false)
let timer = null
let shownSince = 0

watch(loading, (running) => {
  clearTimeout(timer)
  if (running) {
    timer = setTimeout(() => {
      busyVisible.value = true
      shownSince = Date.now()
    }, BUSY_THRESHOLD)
    return
  }
  if (!busyVisible.value) return
  const left = MIN_DURATION - (Date.now() - shownSince)
  if (left <= 0) busyVisible.value = false
  else timer = setTimeout(() => { busyVisible.value = false }, left)
})

onUnmounted(() => {
  clearTimeout(timer)
  window.removeEventListener('keydown', onKeydown)
})

// the field follows the query, so it reflects a browser back
watch(() => state.q, (q) => { input.value = q })

// The criteria that make the request, in one place: the list serves both the return to page
// one and the reload, and forgetting a key in either was the trap.
const CRITERIA = () => [
  state.q, state.type, state.letter, state.town, state.building_type, state.name, state.town_like,
  state.sort, state.order
]

// a change of query, filter or sort goes back to page one
watch(() => CRITERIA().join('\u0000'), () => { state.page = 1 })
watch(() => [...CRITERIA(), state.page].join('\u0000'), load)

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  restore()
  input.value = state.q
  load()
})
</script>
