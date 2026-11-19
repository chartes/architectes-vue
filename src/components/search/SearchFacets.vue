<template>
  <aside class="facets" aria-label="Filtres du répertoire">
    <!-- The column header answers the table header; as a panel on a narrow screen it also
         carries the close button. -->
    <h2 class="facets__title">
      Filtres
      <button type="button" class="facets__close" @click="emit('close')">
        <span aria-hidden="true">×</span>
        <span class="sr-only">Fermer les filtres</span>
      </button>
    </h2>

    <div v-if="active.length" class="facets__active">
      <div class="facets__active-title">
        Filtres actifs
        <button type="button" class="facets__all" @click="emit('reset')">tout retirer</button>
      </div>
      <ul class="facets__tags">
        <li v-for="f in active" :key="`${f.key}-${f.value}`">
          <button type="button" @click="emit('update', { key: f.key, value: '' })">
            {{ f.valueLabel }}<span aria-hidden="true"> ×</span>
            <span class="sr-only">retirer le filtre {{ f.label }}</span>
          </button>
        </li>
      </ul>
    </div>

    <!-- Kind: architects have a notice, cited persons do not -->
    <section class="facets__group">
      <h3>Qualité</h3>
      <ul class="facets__list facets__list--kind">
        <li v-for="q in kinds" :key="q.type">
          <!-- Architects are the directory itself: the line counts them and says they are kept,
               but opens no action, so nothing in it is clickable. -->
          <span v-if="q.fixed" class="facets__row facets__row--fixed">
            <span class="facets__state" aria-hidden="true">✓</span>
            <EntityMark :type="q.type" :labelled="false" :indent="false" />
            <span class="facets__value">{{ q.label }}</span>
            <span class="facets__n">{{ q.total }}</span>
          </span>
          <button
            v-else
            type="button"
            class="facets__row"
            :class="{ active: q.on }"
            :aria-pressed="q.on"
            @click="emit('update', { key: 'type', value: q.type })"
          >
            <span v-if="q.on" class="facets__state" aria-hidden="true">✓</span>
            <EntityMark :type="q.type" :labelled="false" :indent="false" />
            <span class="facets__value">{{ q.label }}</span>
            <span class="facets__n">{{ q.total }}</span>
          </button>
        </li>
      </ul>
    </section>

    <section v-for="group in groups" :key="group.key" class="facets__group">
      <h3>
        {{ group.label }}
        <router-link
          v-if="group.index"
          :to="group.index"
          class="button button--slim facets__index"
          >Index</router-link
        >
      </h3>
      <p v-if="!group.values.length" class="facets__empty">—</p>
      <ul v-else class="facets__list">
        <li v-for="v in group.visible" :key="v.value">
          <button
            type="button"
            class="facets__row"
            :class="{ active: selected[group.key] === v.value }"
            :aria-pressed="selected[group.key] === v.value"
            @click="toggle(group.key, v.value)"
          >
            <span
              v-if="selected[group.key] === v.value"
              class="facets__state"
              aria-hidden="true"
              >✓</span
            >
            <span class="facets__value">{{ v.value }}</span>
            <span class="facets__n">{{ v.total }}</span>
          </button>
        </li>
      </ul>
      <button
        v-if="group.values.length > THRESHOLD"
        type="button"
        class="facets__more"
        @click="expanded[group.key] = !expanded[group.key]"
      >
        {{ expanded[group.key] ? 'voir moins' : group.moreLabel }}
      </button>
      <p v-else-if="group.truncated" class="facets__truncated">
        les {{ group.values.length }} valeurs les plus fréquentes
      </p>
    </section>
  </aside>
</template>

<script setup>
import { computed, reactive } from 'vue'

import EntityMark from '@/components/search/EntityMark.vue'

/**
 * The directory facets. Three groups, two of which open onto an index: town leads to the index
 * of places, building type to the index of buildings.
 *
 * Counts come from the API, and each facet ignores the restriction it serves to set, so that a
 * click never makes the other values disappear.
 */
const THRESHOLD = 8

const props = defineProps({
  /** facets as returned by /search */
  facets: { type: Object, default: () => ({}) },
  /** facets_truncated: per facet, true when values remain beyond the list received */
  truncated: { type: Object, default: () => ({}) },
  /** current filters: { town, building_type } */
  selected: { type: Object, default: () => ({}) },
  /** kinds of notice kept */
  types: { type: Array, default: () => ['architect'] }
})

const emit = defineEmits(['update', 'reset', 'close'])

const LABELS = {
  town: 'Commune',
  building_type: 'Édifices'
}

/** Facets that double an index keep a link to it. */
const INDEX = {
  town: { name: 'places' },
  building_type: { name: 'buildings' }
}

const KINDS = [
  { type: 'architect', label: 'architectes' },
  { type: 'person', label: 'personnes citées' }
]

/** The kind the directory keeps of itself, hence never a filter one sets. */
const DEFAULT_KIND = 'architect'

const expanded = reactive({ town: false, building_type: false })

const kinds = computed(() => {
  const byType = Object.fromEntries((props.facets.entity_type || []).map((f) => [f.value, f.total]))
  return KINDS.map((q) => ({
    ...q,
    total: byType[q.type] ?? 0,
    on: props.types.includes(q.type),
    fixed: q.type === DEFAULT_KIND
  }))
})

const groups = computed(() =>
  Object.entries(LABELS).map(([key, label]) => {
    const values = props.facets[key] || []
    const truncated = Boolean(props.truncated[key])
    return {
      key,
      label,
      values,
      truncated,
      index: INDEX[key],
      // the API caps the list: do not present it as exhaustive when it is not
      moreLabel: truncated
        ? `voir les ${values.length} valeurs les plus fréquentes`
        : `voir les ${values.length} valeurs`,
      visible: expanded[key] ? values : values.slice(0, THRESHOLD)
    }
  })
)

const active = computed(() => {
  const list = Object.entries(LABELS)
    .filter(([key]) => props.selected[key])
    .map(([key, label]) => ({
      key,
      label: `${label} ${props.selected[key]}`,
      valueLabel: props.selected[key],
      value: props.selected[key]
    }))
  // Kind only shows as a filter through what it adds: architects being the directory itself,
  // only a widened kind deserves a tag, and that tag does not name them.
  const added = KINDS.filter((q) => q.type !== DEFAULT_KIND && props.types.includes(q.type))
  if (added.length || !props.types.includes(DEFAULT_KIND)) {
    const labels = (added.length ? added : KINDS.filter((q) => props.types.includes(q.type)))
      .map((q) => q.label)
    list.unshift({
      key: 'type-reset',
      label: `qualité ${labels.join(' et ')}`,
      valueLabel: labels.join(' et '),
      value: ''
    })
  }
  return list
})

/** One click sets the filter, a second removes it. */
const toggle = (key, value) => {
  emit('update', { key, value: props.selected[key] === value ? '' : value })
}
</script>
