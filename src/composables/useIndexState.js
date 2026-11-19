import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'

/**
 * Keeps an index state (letter, filters, sort, page) in the URL and in the session.
 *
 * The URL is the reference, so a filtered index can be copied and shared; the session only
 * serves the way back from a notice, through the browser's back button.
 */
export function useIndexState (name, state, { keys }) {
  const route = useRoute()
  const router = useRouter()
  const store = useStore()

  const readUrl = () => {
    let found = false
    for (const key of keys) {
      const value = route.query[key]
      if (value !== undefined) {
        state[key] = typeof state[key] === 'number' ? Number(value) || state[key] : String(value)
        found = true
      }
    }
    return found
  }

  const readSession = () => {
    const saved = store.getters.indexStateOf(name)
    if (!saved) return false
    for (const key of keys) {
      if (saved[key] !== undefined) state[key] = saved[key]
    }
    return true
  }

  /** URL first; session only when the URL carries no parameter. */
  const restore = () => {
    if (!readUrl()) readSession()
  }

  const write = () => {
    const query = {}
    for (const key of keys) {
      const value = state[key]
      if (value !== '' && value !== null && value !== undefined && !(key === 'page' && value === 1)) {
        query[key] = String(value)
      }
    }
    store.commit('SET_INDEX_STATE', { name, payload: { ...state } })
    if (JSON.stringify(query) !== JSON.stringify(route.query)) {
      router.replace({ query }).catch(() => {})
    }
  }

  const stop = watch(
    () => keys.map((key) => state[key]).join('\u0000'),
    () => write()
  )

  return { restore, persist: write, stop }
}
