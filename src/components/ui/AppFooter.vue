<template>
  <footer class="footer">
    <div class="footer__inner">
      <!-- The title again, in the banner's didone: the footer closes on what opened the page. -->
      <p class="footer__title">
        {{ title }}<span v-if="byline" class="footer__byline">{{ byline }}</span>
      </p>

      <nav class="footer__links" aria-label="Pied de page">
        <ul>
          <li><router-link :to="{ name: 'home' }">Présentation</router-link></li>
          <li><router-link :to="{ name: 'bibliography' }">Bibliographie</router-link></li>
          <li>
            <a :href="LINKS.legal" target="_blank" rel="noopener">Mentions légales</a>
          </li>
          <li><a :href="LINKS.contact" target="_blank" rel="noopener">Contact</a></li>
          <li><a :href="LINKS.humanum" target="_blank" rel="noopener">Huma-Num</a></li>
          <li v-if="apiDocsUrl">
            <a :href="apiDocsUrl" target="_blank" rel="noopener">Documentation de l’API</a>
          </li>
        </ul>
      </nav>

      <a :href="encUrl" target="_blank" rel="noopener" class="footer__enc">
        <img :src="logoEnc" alt="École nationale des chartes" />
      </a>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'

import logoEnc from '@/assets/images/logo_enc_complet.svg'

/** Footer on the DOTS pattern: title left, links in the middle, the School logo right. */
const LINKS = {
  legal: 'https://www.chartes.psl.eu/mentions-legales',
  contact: 'https://www.chartes.psl.eu/ecole/au-quotidien/contact',
  humanum: 'https://www.huma-num.fr/'
}

const store = useStore()
const encUrl = computed(() => store.state.encUrl)
const apiDocsUrl = computed(() => store.state.apiDocsUrl)
const byline = computed(() => store.state.byline)
const title = computed(() => store.state.title || 'Répertoire des architectes diocésains')
</script>
