<template>
  <h1>Le répertoire</h1>

  <HomeCards v-if="infos" :infos="infos" />
  <StateMessage :loading="loading" :error="error" />

  <template v-if="infos">
    <section class="notice__section">
      <h2>Les architectes les plus cités dans les notices</h2>
      <ol>
        <li v-for="a in infos.most_cited_architects" :key="a.id">
          <ArchitectLinks :architects="[a]" />
          <span class="lede"> — {{ a.total }} notice(s)</span>
        </li>
      </ol>
    </section>

    <section class="notice__section">
      <h2>Les bâtiments les plus partagés</h2>
      <ol>
        <li v-for="b in infos.most_cited_buildings" :key="b.id">
          <router-link :to="{ name: 'buildings', query: { q: b.town } }">{{ b.label }}</router-link>
          <span class="lede"> — {{ b.total }} architecte(s)</span>
        </li>
      </ol>
    </section>
  </template>

  <section class="notice__section">
    <h2>Présentation</h2>

    <p>
      L’ouvrage que j’ai publié en 1993 sur l’administration du service des édifices diocésains,
      connu sous le titre, <em>Les Cathédrales au XIX<sup>e</sup> siècle</em>, offrait en annexe un
      répertoire des architectes diocésains. Depuis la parution de l’ouvrage, ce dictionnaire a
      amplement servi à la communauté des chercheurs ; l’<em>Allgemeines Künstlerlexicon</em> (Sauer)
      le dépouille de façon systématique pour la mise à jour des notices du « Thieme und Becker ». Il
      m’a paru utile de publier, avec l’assentiment des éditions Economica, une version électronique
      de ce répertoire, enrichie de références à des travaux récents, la plupart inédits, travaux
      dirigés à l’École pratique des hautes études et à l’École nationale des chartes pour beaucoup.
    </p>

    <p>
      La version publiée aux éditions Economica offre l’avantage, unique pour un répertoire
      biographique, de deux index pour les noms propres et les noms de lieux. La version électronique
      s’est attachée, en les améliorant, à fournir à l’utilisateur pressé les mêmes commodités.
    </p>

    <p>
      Au moment où diverses institutions évoquent l’éventualité de la publication d’un dictionnaire
      exhaustif des architectes en France, il a paru judicieux d’en stimuler le zèle en proposant cet
      ensemble de notices au public ; c’est au caractère quantitativement limité du groupe
      professionnel étudié qu’il doit d’être ici abouti.
    </p>

    <p>
      Ce répertoire sera tenu informé de l’avancement des recherches universitaires. Il est espéré que
      l’utilisateur de cette version électronique aura à cœur de compenser le service rendu en
      signalant les omissions et les erreurs qu’il y relèvera.
    </p>

    <p class="lede">Jean-Michel Leniaud</p>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useStore } from 'vuex'

import ArchitectLinks from '@/components/notice/ArchitectLinks.vue'
import HomeCards from '@/components/ui/HomeCards.vue'
import StateMessage from '@/components/ui/StateMessage.vue'
import { errorMessage } from '@/api/client'

const store = useStore()
const loading = ref(false)
const error = ref('')

const infos = computed(() => store.state.infos)

onMounted(async () => {
  loading.value = true
  try {
    await store.dispatch('loadInfos')
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
})
</script>
