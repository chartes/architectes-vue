import { ref, watch } from 'vue'

import { KEYS } from '@/components/ui/backdrops'

/**
 * The chosen page backdrop, while the mock-ups are being compared.
 *
 * The value comes from the URL (`?fond=tiers-point`), else from local storage, else none. It is
 * shared: the module is evaluated once, so the picker and the backdrop read the same ref.
 */
const STORAGE_KEY = 'architectes.fond'

const read = () => {
  const asked = new URLSearchParams(window.location.search).get('fond')
  if (asked && KEYS.includes(asked)) return asked
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved && KEYS.includes(saved)) return saved
  } catch {
    // private browsing, storage refused: do without
  }
  return 'aucun'
}

export const selectedBackdrop = ref(read())

watch(selectedBackdrop, (value) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // same: the choice will not survive a reload, and that is fine
  }
})

export const useBackdrop = () => selectedBackdrop
