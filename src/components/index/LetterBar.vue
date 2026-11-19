<template>
  <div v-if="letters.length" class="letters" role="group" aria-label="Filtrer par initiale">
    <button type="button" :class="{ active: !modelValue }" @click="choose('')">Toutes</button>
    <button
      v-for="l in letters"
      :key="l.letter"
      type="button"
      :class="{ active: modelValue === l.letter }"
      :title="`${l.total} notice(s)`"
      @click="choose(l.letter)"
    >
      {{ l.letter }}<span class="n">{{ l.total }}</span>
    </button>
  </div>
</template>

<script setup>
const props = defineProps({
  letters: { type: Array, default: () => [] },
  modelValue: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

/** Clicking the active letter again clears it, like a switch. */
const choose = (letter) => emit('update:modelValue', props.modelValue === letter ? '' : letter)
</script>
