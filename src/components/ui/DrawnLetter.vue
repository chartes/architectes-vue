<template>
  <svg
    class="letter"
    :class="{ 'letter--drawn': animated }"
    :style="animated ? { '--rank': rank } : null"
    :viewBox="viewBox"
    aria-hidden="true"
    focusable="false"
  >
    <!-- Extended edges, thin stroke. `pathLength` normalises every path to 1, so they can all be
         drawn at the same pace without measuring any of them. -->
    <g
      fill="none"
      stroke="currentColor"
      :stroke-width="constructionWidth"
      :opacity="constructionOpacity"
      shape-rendering="geometricPrecision"
    >
      <path
        v-for="(line, i) in letter.construction"
        :key="`c${i}`"
        :d="line"
        class="letter__stroke"
        path-length="1"
        :style="animated ? { '--i': i } : null"
      />
    </g>
    <!-- The letter body: outline and counter in a single path. -->
    <path
      class="letter__body"
      fill="currentColor"
      fill-rule="evenodd"
      :d="letter.body.join(' ')"
    />
  </svg>
</template>

<script setup>
/**
 * One letter of the monogram: a flat shape with straight edges, over the thin extension of its
 * own sides.
 *
 * Framing is a prop because the two uses differ: the monogram keeps the 72 square, which lets
 * the construction run; the title takes the tighter `letter.title.viewBox` so the letter aligns
 * with the text that follows.
 */
defineProps({
  /** an entry of letters.js: { body: [outline, counter], construction: [...] } */
  letter: { type: Object, required: true },
  viewBox: { type: String, default: '0 0 72 72' },
  /** raise it for small sizes, where the thin stroke falls below one pixel */
  constructionWidth: { type: Number, default: 0.8 },
  constructionOpacity: { type: Number, default: 1 },
  /** draws the letter on arrival: construction first, then the body */
  animated: { type: Boolean, default: false },
  /** rank of the letter in the word, which staggers its entrance */
  rank: { type: Number, default: 0 }
})
</script>
