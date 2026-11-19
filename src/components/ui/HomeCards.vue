<template>
  <!-- The three doors into the directory: persons, buildings, places. Each carries its figure
       and a document rather than a pictogram — a face, an elevation, a map. The figure sits in
       the image, in reserve at the foot, with the credit under it.
       Two of the three carry a second access: cited persons for the first, the interactive map
       for the third. The whole card is clickable and leads to its first access; the lines sit
       above that surface and keep their own destination. -->
  <ul class="cards" aria-label="Entrées du répertoire">
    <li v-for="c in cards" :key="c.key" class="card" :class="`card--${c.key}`">
      <figure class="card__frame">
        <img :src="c.image" :alt="c.alt" loading="lazy" width="900" height="1200" />
        <router-link
          :to="c.access[0].to"
          class="card__surface"
          tabindex="-1"
          aria-hidden="true"
        />
        <figcaption class="card__caption">
          <p
            v-for="(a, i) in c.access"
            :key="a.label"
            class="card__line"
            :class="{ 'card__line--second': i > 0 }"
          >
            <!-- An open access is a link; a forthcoming one keeps the shape without the
                 destination: it announces, it does not promise. -->
            <component
              :is="a.to ? 'router-link' : 'span'"
              :to="a.to"
              class="card__link"
              :class="{ 'card__link--waiting': !a.to }"
            >
              <span v-if="a.n !== undefined" class="card__n">{{ fmt(a.n) }}</span>
              <span v-else class="card__title">{{ a.title }}</span>
              <span class="card__label">{{ a.label }}</span>
            </component>
          </p>
          <p class="card__credit">{{ c.credit }}</p>
        </figcaption>
      </figure>
    </li>
  </ul>
</template>

<script setup>
import { computed } from 'vue'

import personnes from '@/assets/images/home/i-personnes.webp'
import edifices from '@/assets/images/home/i-edifices.webp'
import lieux from '@/assets/images/home/i-lieux.webp'
import { formatNumber } from '@/composables/useFormat'

const props = defineProps({
  /** the store `infos` object: total_architects, total_buildings, total_persons, total_places */
  infos: { type: Object, required: true }
})

const fmt = formatNumber

/**
  * Both person counts sit on one card: these are the same people, some with a notice of their
  * own, others only cited by one. Likewise the places card carries its two consultations, the
  * table and the map — two views of one set, not two entries. The map is waiting for the
  * coordinates of the places; it only needs a destination.
  */
const cards = computed(() => [
  {
    key: 'personnes',
    image: personnes,
    alt: "Portrait photographique d'Eugène Viollet-le-Duc, assis, de trois quarts",
    credit: 'Eugène Viollet-le-Duc par Nadar, vers 1878. Domaine public.',
    access: [
      { n: props.infos.total_architects, label: 'notices d’architectes', to: { name: 'directory' } },
      { n: props.infos.total_persons, label: 'personnes citées', to: { name: 'directory', query: { type: 'person' } } }
    ]
  },
  {
    key: 'edifices',
    image: edifices,
    alt: "Élévation lavée d'une travée du chœur de la cathédrale de Soissons",
    credit: 'Soissons, travée du chœur, par Émile Boeswillwald, 1850. Archives nationales, F/19.',
    access: [{ n: props.infos.total_buildings, label: 'édifices', to: { name: 'buildings' } }]
  },
  {
    key: 'lieux',
    image: lieux,
    alt: 'Détail de la carte de Cassini autour de Paris',
    credit: 'Carte de Cassini, première feuille (Paris), 1756. Wikimedia Commons, CC BY-SA 4.0.',
    access: [
      { n: props.infos.total_places, label: 'lieux', to: { name: 'places' } },
      { titre: 'Sur la carte', quoi: 'à venir', vers: null }
    ]
  }
])
</script>
