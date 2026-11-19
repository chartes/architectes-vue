<template>
  <p class="logotype" :class="{ 'logotype--waiting': !animated }">
    <router-link :to="{ name: 'home' }">
      <!-- The title as machines read it: what follows is decorative, and a screen reader would
           hear "épertoire des rchitectes iocésains". -->
      <span class="sr-only">{{ fullTitle }}</span>
      <span aria-hidden="true" class="logotype__words" :class="{ 'logotype__words--entering': animated }"
        ><template v-for="(part, i) in PARTS" :key="part.rest"
          ><span class="logotype__group"
            ><DrawnLetter
              :letter="part.letter"
              :view-box="part.letter.title.viewBox"
              :construction-width="CONSTRUCTION_WIDTH"
              :construction-opacity="0.75"
              :animated="animated"
              :rank="i"
              class="initial"
              :style="{ width: part.letter.title.width + 'em' }"
              /><span class="logotype__word" :style="{ '--rank': i }">{{ part.rest }}</span
            ></span
          >{{ i < PARTS.length - 1 ? ' ' : '' }}</template
        ></span
      >
    </router-link>
    <span
      v-if="suffix"
      aria-hidden="true"
      class="logotype__suffix"
      :class="{ 'logotype__word': animated }"
      :style="{ '--rank': 3 }"
      v-html="suffix"
    />
  </p>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useStore } from 'vuex'

import DrawnLetter from '@/components/ui/DrawnLetter.vue'
import { R, A, D } from '@/components/ui/letters'

/**
 * The site title, which is also its mark: the three initials are drawn letters set in the text
 * at cap height.
 *
 * Alignment rests on two measurements: the Bodoni Moda cap is 0.75 em (1500 of 2000 units), and
 * the letter box is 64 units for 48 of cap height — hence a height of 1 em and a baseline 0.125
 * em below the box, which is the `vertical-align` of `.initiale`. Changing the display face
 * means redoing those two values.
 */
const store = useStore()
// 0.8 would fall below one pixel at title size
const CONSTRUCTION_WIDTH = 1.75

/**
 * The title in groups: a drawn initial and the word it opens. Each group is unbreakable and the
 * spaces between them live in the template, so the title can wrap between groups but never
 * between a capital and its word.
 */
const PARTS = [
  { letter: R, rest: 'épertoire des' },
  { letter: A, rest: 'rchitectes' },
  { letter: D, rest: 'iocésains' }
]

/**
 * The entrance plays once, on arrival: the banner stays mounted from view to view.
 *
 * It waits for the fonts, and the title stays invisible until then — otherwise the title first
 * appears in the fallback face and the capitals slide sideways when Bodoni arrives. Two
 * safeguards: `catch` if a font is missing, and a capped wait if they are slow.
 */
const MAX_WAIT = 1200
const animated = ref(false)

onMounted(() => {
  const start = () => {
    animated.value = true
  }
  const timer = setTimeout(start, MAX_WAIT)
  const done = () => {
    clearTimeout(timer)
    start()
  }
  if (document.fonts?.ready) document.fonts.ready.then(done).catch(done)
  else done()
})

const fullTitle = computed(() => store.state.title || 'Répertoire des architectes diocésains')

/** What the configured title carries beyond the three composed words: "du XIXe siècle". */
const suffix = computed(() => {
  const rest = fullTitle.value.replace(/^R[ée]pertoire des architectes dioc[ée]sains\s*/i, '')
  return rest ? rest.replace(/\b(XIX|XX|XVIII)e\b/g, '$1<sup>e</sup>') : ''
})
</script>
