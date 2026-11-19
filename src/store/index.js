import { createStore } from 'vuex'

const INDEX_STATE_KEY = 'architectes:indexState'

function loadIndexState () {
  try {
    const raw = sessionStorage.getItem(INDEX_STATE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch (e) {
    return {}
  }
}

function saveIndexState (state) {
  try {
    sessionStorage.setItem(INDEX_STATE_KEY, JSON.stringify(state))
  } catch (e) {
    /* private browsing: no session memory, and that is fine */
  }
}

/**
 * Index state (letter, filters, sort, page) is kept for the session, so that coming back from
 * a notice finds the index as it was left.
 */
export default createStore({
  state: {
    apiUrl: import.meta.env.VITE_APP_API_URL,
    apiDocsUrl: import.meta.env.VITE_APP_API_DOCS,
    title: import.meta.env.VITE_APP_TITLE,
    byline: import.meta.env.VITE_APP_BYLINE,
    encUrl: import.meta.env.VITE_APP_ENC_URL,
    elecUrl: import.meta.env.VITE_APP_ELEC_URL,
    infos: null,
    // last breadcrumb link, set by views with a dynamic title
    breadcrumb: '',
    indexState: loadIndexState()
  },

  getters: {
    indexStateOf: (state) => (name) => state.indexState[name] || null
  },

  mutations: {
    SET_INFOS (state, infos) {
      state.infos = infos
    },
    SET_BREADCRUMB (state, label) {
      state.breadcrumb = label || ''
    },
    SET_INDEX_STATE (state, { name, payload }) {
      state.indexState = { ...state.indexState, [name]: payload }
      saveIndexState(state.indexState)
    }
  },

  actions: {
    /** Home figures are fetched once per session. */
    async loadInfos ({ state, commit }) {
      if (state.infos) return state.infos
      const { getInfos } = await import('@/api/directory')
      const infos = await getInfos()
      commit('SET_INFOS', infos)
      return infos
    }
  }
})
