<template>
  <header class="banner">
    <div class="banner__inner">
      <!-- the School logo stands for the link that used to name it: the compact ELEC mark -->
      <a :href="encUrl" target="_blank" rel="noopener" class="banner__enc">
        <img :src="logoEnc" alt="École nationale des chartes" />
      </a>
      <SiteTitle />
      <!-- Scientific direction belongs to the footer: the banner keeps what names the site and
           what leads elsewhere. -->
      <nav class="banner__links">
        <a
          v-if="apiDocsUrl"
          :href="apiDocsUrl"
          target="_blank"
          rel="noopener"
          class="banner__api"
          title="Documentation de l’API"
        >
          <img :src="logoApi" alt="API" />
        </a>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'

import logoApi from '@/assets/images/logo_api.svg'
import logoEnc from '@/assets/images/logo_enc_elec.svg'
import SiteTitle from '@/components/ui/SiteTitle.vue'

const store = useStore()
const encUrl = computed(() => store.state.encUrl)
const apiDocsUrl = computed(() => store.state.apiDocsUrl)
</script>
