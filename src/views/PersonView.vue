<template>
  <StateMessage :loading="loading" :error="error" />

  <article v-if="person">
    <h1>{{ person.name }}</h1>

    <p v-if="fromSearch" class="lede">
      Terme recherché souligné dans la notice.
      <router-link :to="{ name: 'directory', query: { q: query } }">Retour aux résultats</router-link>
    </p>

    <!-- A cited person has no notice of their own: the page lists the notices that name them. -->
    <p v-if="!isArchitect" class="lede">
      Personne citée dans le répertoire. Elle n’a pas de notice propre : ce sont les notices
      d’architectes ci-dessous qui la mentionnent.
    </p>

    <NoticeHtml v-if="person.biography" :html="person.biography" :query="query" />

    <section v-if="person.buildings?.length" class="notice__section">
      <h2>Bâtiments <span class="count">({{ person.buildings.length }})</span></h2>
      <BuildingLine v-for="b in person.buildings" :key="b.id" :building="b" />
    </section>

    <section v-if="person.bibliography" class="notice__section">
      <h2>Bibliographie</h2>
      <NoticeHtml :html="person.bibliography" :query="query" />
    </section>

    <section v-if="!isArchitect && person.architects?.length" class="notice__section">
      <h2>Citée dans <span class="count">({{ countLabel(person.architects.length, 'notice') }})</span></h2>
      <ul>
        <li v-for="a in person.architects" :key="a.id">
          <ArchitectLinks :architects="[a]" :query="query" />
        </li>
      </ul>
    </section>

    <section v-if="hasCrossRefs" class="notice__section">
      <h2>Renvois</h2>
      <dl class="cross-refs">
        <template v-if="person.cites?.length">
          <dt>Voir aussi</dt>
          <dd><ArchitectLinks :architects="person.cites" />.</dd>
        </template>
        <template v-if="person.cited_by?.length">
          <dt>Autres architectes concernés</dt>
          <dd><ArchitectLinks :architects="person.cited_by" />.</dd>
        </template>
        <template v-if="person.persons?.length">
          <dt>Personnes citées</dt>
          <dd>
            <template v-for="(p, i) in person.persons" :key="p.id">
              <router-link :to="{ name: 'person', params: { id: String(p.id) } }">{{ p.name }}</router-link
              ><template v-if="i < person.persons.length - 1"> ; </template>
            </template>.
          </dd>
        </template>
        <template v-if="person.places?.length">
          <dt>Lieux cités</dt>
          <dd>
            <template v-for="(l, i) in person.places" :key="l.id">
              <router-link :to="{ name: 'places', query: { q: l.town || l.building_name || '' } }">
                {{ [l.town, l.building_name || l.type].filter(Boolean).join(', ') }}
              </router-link><template v-if="i < person.places.length - 1"> ; </template>
            </template>.
          </dd>
        </template>
      </dl>
    </section>

    <p class="lede notice__section">
      <router-link :to="{ name: 'directory' }">‹ Répertoire</router-link>
    </p>
  </article>
</template>

<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import ArchitectLinks from '@/components/notice/ArchitectLinks.vue'
import BuildingLine from '@/components/notice/BuildingLine.vue'
import NoticeHtml from '@/components/notice/NoticeHtml.vue'
import StateMessage from '@/components/ui/StateMessage.vue'
import { errorMessage } from '@/api/client'
import { getPerson } from '@/api/directory'
import { countLabel } from '@/composables/useFormat'

/**
 * One page for one person. Architects and cited persons share a single table in the database,
 * hence a single path, the database id for everyone, and a single call: the API answers with
 * `is_architect` and fills either the notice or the list of citing notices.
 */
const route = useRoute()
const store = useStore()
const person = ref(null)
const isArchitect = ref(false)
const loading = ref(true)
const error = ref('')

const query = computed(() => String(route.query.q || ''))
const fromSearch = computed(() => Boolean(query.value) && isArchitect.value)

const hasCrossRefs = computed(() =>
  Boolean(
    person.value &&
      (person.value.cites?.length ||
        person.value.cited_by?.length ||
        person.value.persons?.length ||
        person.value.places?.length)
  )
)

// discards the answer of a person left before it arrived
let token = 0
const load = async () => {
  const mine = ++token
  loading.value = true
  error.value = ''
  person.value = null
  try {
    const found = await getPerson(route.params.id)
    if (mine !== token) return
    isArchitect.value = Boolean(found.is_architect)
    person.value = found
    store.commit('SET_BREADCRUMB', found.name)
    document.title = `${found.name} — Répertoire des architectes diocésains`
  } catch (e) {
    if (mine !== token) return
    error.value = errorMessage(e)
  } finally {
    if (mine === token) loading.value = false
  }
}

watch(() => route.params.id, load, { immediate: true })

onUnmounted(() => store.commit('SET_BREADCRUMB', ''))
</script>
