<template>
  <div class="building">
    <router-link
      :to="{ name: 'buildings', query: { q: building.town } }"
      :title="`Index des édifices de ${building.town}`"
    >{{ building.town }}</router-link><template v-if="detail">, {{ detail }}</template><template
      v-if="coArchitects.length"
    > ; avec <ArchitectLinks :architects="coArchitects" inline /></template>.
  </div>
</template>

<script setup>
import { computed } from 'vue'
import ArchitectLinks from '@/components/notice/ArchitectLinks.vue'

const props = defineProps({
  building: { type: Object, required: true }
})

/** "Town, building name" when the building is named, "Town, type" otherwise. */
const detail = computed(() => props.building.placename || props.building.type || '')

const coArchitects = computed(() => props.building.co_architects || [])
</script>
