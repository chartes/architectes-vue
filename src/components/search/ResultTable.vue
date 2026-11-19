<template>
  <table class="index index--search">
    <thead>
      <tr>
        <!-- The arrow is always rendered and only hidden when the column does not carry the
             sort: showing and hiding it changed the header width, and the table jumped. -->
        <th
          v-for="col in COLUMNS"
          :key="col.key"
          :class="{ sortable: col.sort }"
          :style="col.width ? { width: col.width } : null"
          :aria-sort="col.sort ? (sort === col.sort ? (order === 'asc' ? 'ascending' : 'descending') : 'none') : null"
          @click="col.sort && emit('trier', col.sort)"
        >
          {{ col.label }}
          <span
            v-if="col.sort"
            class="arrow"
            :class="{ 'arrow--mute': sort !== col.sort }"
            aria-hidden="true"
            >{{ sort === col.sort && order === 'desc' ? '▼' : '▲' }}</span
          >
        </th>
      </tr>
      <!-- Filter row, one input per column. Typing waits for a pause before reaching the API.
           The inputs sit outside the sortable header cells, which would sort on every click. -->
      <tr class="index__filters">
        <th>
          <label class="sr-only" for="filtre-nom">Filtrer par nom</label>
          <input
            id="filtre-nom"
            v-model.trim="nameFilter"
            type="search"
            class="index__filter"
            placeholder="filtrer par nom…"
            autocomplete="off"
          />
        </th>
        <th>
          <label class="sr-only" for="filtre-commune">Filtrer par commune</label>
          <input
            id="filtre-commune"
            v-model.trim="townFilter"
            type="search"
            class="index__filter"
            placeholder="filtrer par commune…"
            autocomplete="off"
          />
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="n in items" :key="`${n.entity_type}-${n.id}`">
        <!-- Both cells are columns: what identifies on top, what is added below. -->
        <td class="search__name">
          <span class="search__name-line">
            <EntityMark :type="n.entity_type" />
            <ArchitectLinks v-if="n.entity_type === 'architect'" :architects="[n]" :query="query" />
            <!-- A cited person has no notice but has a page: the name leads to it. -->
            <router-link
              v-else
              class="search__no-notice"
              :to="{ name: 'person', params: { id: String(n.id) }, query: query ? { q: query } : {} }"
              >{{ n.name }}</router-link
            >
          </span>
        </td>
        <td class="search__work">
          <!-- The count opens the line of towns, of which it is the tally. -->
          <p v-if="countText(n) || summary(n)" class="search__towns">
            <span v-if="countText(n)" class="search__kind">{{ countText(n) }}</span
            ><template v-if="countText(n) && summary(n)">&#160;: </template>{{ summary(n) }}
          </p>
          <!-- fragments from the API, the term already wrapped in <mark> -->
          <p v-if="n.highlight" class="search__excerpt" v-html="n.highlight" />
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'

import ArchitectLinks from '@/components/notice/ArchitectLinks.vue'
import EntityMark from '@/components/search/EntityMark.vue'
import { countLabel } from '@/composables/useFormat'

/**
  * The table of notices, which carries both kinds of person: an architect has a notice and the
  * name leads to it; a cited person is known only through the architects who cite them, named
  * in the second column.
  *
  * Second column: what the architect built, then the excerpt where the term was found. That
  * excerpt is missing when the match is on the name alone, which the first column already shows.
  */
const COLUMNS = [
  { key: 'name', label: 'nom', sort: 'name', width: '28%' },
  { key: 'work', label: 'communes, citations et extrait de la notice', width: '72%' }
]

const props = defineProps({
  items: { type: Array, default: () => [] },
  /** search term, passed to the open notice so it highlights it */
  query: { type: String, default: '' },
  sort: { type: String, default: 'name' },
  order: { type: String, default: 'asc' },
  /** column filters, held by the view: they travel in the URL */
  name: { type: String, default: '' },
  townLike: { type: String, default: '' }
})

const emit = defineEmits(['trier', 'update:name', 'update:townLike'])

/* Column filters. The field is local so typing stays smooth, and the value only goes up after
   a pause: otherwise every letter would mean a request and a URL rewrite. */
const DELAY = 350
const nameFilter = ref(props.name)
const townFilter = ref(props.townLike)
let timer = null

const report = (event, value) => {
  clearTimeout(timer)
  timer = setTimeout(() => emit(event, value), DELAY)
}

watch(nameFilter, (v) => report('update:name', v))
watch(townFilter, (v) => report('update:townLike', v))

// the view may clear the filters: the fields follow
watch(() => props.name, (v) => { if (v !== nameFilter.value) nameFilter.value = v })
watch(() => props.townLike, (v) => { if (v !== townFilter.value) townFilter.value = v })

onBeforeUnmount(() => clearTimeout(timer))

/** The tally opening the second column; architects only, a cited person has no buildings. */
const countText = (n) => {
  if (n.entity_type !== 'architect') return ''
  // "0 édifice" teaches nothing: the line stays silent
  return n.total_buildings ? countLabel(n.total_buildings, 'édifice') : ''
}

/** An architect's towns, or the architects citing a person. Shortened; the notice has it all. */
const summary = (n) => {
  const source = n.entity_type === 'architect' ? n.town || [] : n.architects || []
  if (!source.length) return ''
  const shown = source.slice(0, 6)
  const rest = source.length - shown.length
  const prefix = n.entity_type === 'architect' ? '' : 'citée par '
  return prefix + shown.join(' ; ') + (rest > 0 ? ` … et ${rest} autre(s)` : '')
}
</script>
