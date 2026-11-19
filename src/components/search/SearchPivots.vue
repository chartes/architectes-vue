<template>
  <section v-if="pivots.length" class="pivots">
    <h2>Rebonds</h2>
    <p class="pivots__lede">
      Les notices d’architectes ci-dessus sont le résultat de la recherche. Les entrées suivantes
      répondent aussi à « {{ query }} » sans être des notices : elles servent à rebondir vers les
      index.
    </p>

    <ul class="pivots__bar">
      <li v-for="r in pivots" :key="r.type">
        <button
          type="button"
          :class="{ active: open === r.type }"
          :aria-expanded="open === r.type"
          @click="toggle(r.type)"
        >
          {{ countLabel(r.total, r.singular, r.plural) }}
          <span class="pivots__chevron" aria-hidden="true">{{ open === r.type ? '▾' : '▸' }}</span>
        </button>
      </li>
    </ul>

    <div v-if="open" class="pivots__panel">
      <p v-if="loading" class="status">Chargement…</p>
      <p v-else-if="error" class="status status--error">{{ error }}</p>
      <template v-else>
        <ul class="pivots__list">
          <li v-for="h in entries" :key="`${h.entity_type}-${h.id}`">
            <router-link :to="entryLink(h)">{{ h.name }}</router-link>
            <span v-if="h.architects?.length" class="pivots__architects">
              — {{ h.architects.slice(0, 3).join(' ; ') }}<template v-if="h.architects.length > 3">…</template>
            </span>
            <span v-if="h.highlight" class="pivots__excerpt" v-html="h.highlight" />
          </li>
        </ul>
        <p v-if="openTotal > entries.length" class="pivots__more">
          {{ entries.length }} sur {{ openTotal }}
          <router-link :to="indexLink(open)" class="button button--slim"
            >Parcourir l’index complet</router-link
          >
        </p>
      </template>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

import { countLabel } from '@/composables/useFormat'
import { errorMessage } from '@/api/client'
import { searchNotices } from '@/api/directory'

/**
  * Pivots: buildings, places and cited persons that also answer the search.
  *
  * They are not results — the directory is about architects — but jump points to the indexes.
  * Their counts come from the entity_type facet, which the API computes outside the type
  * restriction, so they stay known while the table shows architects only. The list is fetched
  * on expand.
  */
const TYPES = [
  { type: 'building', singular: 'bâtiment', plural: 'bâtiments', route: 'buildings' },
  { type: 'place', singular: 'lieu', plural: 'lieux', route: 'places' },
  { type: 'person', singular: 'personne citée', plural: 'personnes citées', route: 'persons' }
]

const LIMIT = 20

const props = defineProps({
  query: { type: String, default: '' },
  /** facets.entity_type as returned by /search */
  counts: { type: Array, default: () => [] },
  /** current filters, so a pivot speaks of the same subset */
  town: { type: String, default: '' },
  buildingType: { type: String, default: '' },
  /** expanded type, held by the parent in the URL: an open pivot can be shared */
  open: { type: String, default: '' }
})

const emit = defineEmits(['update:open'])

const entries = ref([])
const openTotal = ref(0)
const loading = ref(false)
const error = ref('')

const pivots = computed(() => {
  const byType = Object.fromEntries(props.counts.map((c) => [c.value, c.total]))
  return TYPES.filter((t) => byType[t.type]).map((t) => ({ ...t, total: byType[t.type] }))
})

const indexLink = (type) => {
  const found = TYPES.find((t) => t.type === type)
  return { name: found.route, query: { q: props.query } }
}

/** A building or a place leads to its index filtered on its town; a person, on their name. */
const entryLink = (h) => {
  if (h.entity_type === 'person') return { name: 'directory', query: { q: h.name, type: 'person' } }
  const route = h.entity_type === 'building' ? 'buildings' : 'places'
  return { name: route, query: { q: h.town?.[0] || props.query } }
}

let token = 0
const load = async (type) => {
  const mine = ++token
  loading.value = true
  error.value = ''
  try {
    const page = await searchNotices({
      q: props.query,
      types: [type],
      town: props.town,
      buildingType: props.buildingType,
      size: LIMIT,
      facets: false
    })
    if (mine !== token) return
    entries.value = page.items || []
    openTotal.value = page.total || 0
  } catch (e) {
    if (mine === token) error.value = errorMessage(e)
  } finally {
    if (mine === token) loading.value = false
  }
}

const toggle = (type) => {
  emit('update:open', props.open === type ? '' : type)
}

/** The panel reloads on any change of expanded type, query or filter. */
watch(
  () => [props.open, props.query, props.town, props.buildingType].join('\u0000'),
  () => {
    entries.value = []
    openTotal.value = 0
    if (props.open) load(props.open)
  },
  { immediate: true }
)
</script>
