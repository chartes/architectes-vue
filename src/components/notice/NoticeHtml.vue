<template>
  <div class="notice__html" v-html="prepared" @click="followCrossRef" />
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { getArchitectByLegacyId } from '@/api/directory'
import { prepareNotice } from '@/composables/useNoticeHtml'

const props = defineProps({
  html: { type: String, default: '' },
  query: { type: String, default: '' }
})

const router = useRouter()

const prepared = computed(() => prepareNotice(props.html, props.query))

/**
 * Cross-references are plain HTML, not <router-link>: the click is intercepted to stay in the
 * app. A historical id has no page of its own, so it is resolved to a database id first.
 */
const followCrossRef = async (event) => {
  const link = event.target.closest('a.cross-ref')
  if (!link) return
  event.preventDefault()
  const query = props.query ? { q: props.query } : {}
  const internalId = link.getAttribute('data-architect-id')
  if (internalId) {
    router.push({ name: 'person', params: { id: internalId }, query })
    return
  }
  const legacyId = link.getAttribute('data-legacy-id')
  if (!legacyId) return
  try {
    const architect = await getArchitectByLegacyId(legacyId)
    router.push({ name: 'person', params: { id: String(architect.id) }, query })
  } catch (e) {
    /* unknown reference: the link stays dead rather than opening a wrong notice */
  }
}
</script>
