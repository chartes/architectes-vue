import { createRouter, createWebHistory } from 'vue-router'

import PresentationView from '@/views/PresentationView.vue'

/**
 * Paths name the resource as the API names it: /search, /buildings, /places, /persons/:id.
 * The app is self-contained; the old site's addresses are the server's business, not the
 * router's.
 */
const routes = [
  // Landing page, bundled with the app rather than lazy-loaded.
  { path: '/', name: 'home', component: PresentationView },
  // Filters, sort and page travel in the query: /search?type=architect&letter=B&page=2
  {
    path: '/search',
    name: 'directory',
    component: () => import('@/views/DirectoryView.vue'),
    meta: { title: 'Répertoire' }
  },
  {
    path: '/buildings',
    name: 'buildings',
    component: () => import('@/views/BuildingsView.vue'),
    meta: { title: 'Index des édifices' }
  },
  {
    path: '/places',
    name: 'places',
    component: () => import('@/views/PlacesView.vue'),
    meta: { title: 'Index de lieux' }
  },
  {
    path: '/biblio',
    name: 'bibliography',
    component: () => import('@/views/BibliographyView.vue'),
    meta: { title: 'Bibliographie' }
  },
  // One page for one person: architects and cited persons share a table, so they share a path
  // and the database id.
  {
    path: '/persons/:id(\\d+)',
    name: 'person',
    component: () => import('@/views/PersonView.vue'),
    props: true
  },
  {
    path: '/:catchAll(.*)',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior (to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 80 }
    // changing a filter or a page must not jump back to the top of the index
    if (to.path === from.path) return false
    return { top: 0 }
  }
})

const TITRE = import.meta.env.VITE_APP_TITLE

router.afterEach((to) => {
  const page = to.meta?.title
  document.title = page ? `${page} — ${TITRE}` : TITRE
})

export default router
