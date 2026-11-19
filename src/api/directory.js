/**
  * One call per resource of the architectes-app API.
  *
  * Indexes return a fastapi-pagination page: { items, total, page, size, pages }.
  */
import { get } from '@/api/client'

const PAGE_SIZE = Number(import.meta.env.VITE_APP_PAGE_SIZE) || 100

// -------------------------------------------------------------------- architects
export const getArchitects = ({ name, letter, page = 1, size = PAGE_SIZE } = {}) =>
  get('/architects', { name, letter, page, size })

export const getArchitectsLetters = () => get('/architects/letters')

export const getArchitect = (id) => get(`/architects/${id}`)

export const getArchitectByLegacyId = (legacyId) => get(`/architects/legacy/${legacyId}`)

// --------------------------------------------------------------------- buildings
export const getBuildings = ({
  q, town, type, architectId, sort = 'town', order = 'asc', page = 1, size = PAGE_SIZE
} = {}) =>
  get('/buildings', { q, town, type, architect_id: architectId, sort, order, page, size })

/**
 * Value lists for the index selects. They count within the current selection — the types under
 * the chosen town, the towns under the chosen type — so that a count never promises results the
 * table will not show. A list is never filtered by its own dimension, otherwise it would hold a
 * single value and no other could be picked.
 */
export const getBuildingTypes = ({ q, limit, search, town, architectId } = {}) =>
  get('/buildings/types', { q, limit, search, town, architect_id: architectId })

export const getBuildingTowns = ({ q, limit, search, type, architectId } = {}) =>
  get('/buildings/towns', { q, limit, search, type, architect_id: architectId })

export const getBuilding = (id) => get(`/buildings/${id}`)

// ----------------------------------------------------------------------- persons
export const getPersons = ({ name, letter, page = 1, size = PAGE_SIZE } = {}) =>
  get('/persons', { name, letter, page, size })

export const getPersonsLetters = () => get('/persons/letters')

/** One person, architect or not; `is_architect` says which half of the payload is filled. */
export const getPerson = (id) => get(`/persons/${id}`)

// ------------------------------------------------------------------------ places
export const getPlaces = ({ q, town, architectId, page = 1, size = PAGE_SIZE } = {}) =>
  get('/places', { q, town, architect_id: architectId, page, size })

// ------------------------------------------------------------------------ figures
export const getInfos = () => get('/infos')

/**
  * Full-text search, served by the API's Elasticsearch index.
  *
  * Without `q`, every notice answers in alphabetical order, which makes this the browsable
  * index. With `q`, the search covers names, biographies and bibliographies; accents and case
  * are ignored, a quoted phrase requires adjacent words, and a name prefix is enough.
  *
  * The response has the shape of an index — { items, total, page, size, pages } — plus facets.
  * The two scopes differ: entity_type ignores the type filter and feeds the pivots, while town
  * and building_type only cover the matching notices and act as filters.
  *
  * Each result carries entity_type (architect, person, building, place) and highlight, the text
  * fragments where the term is wrapped in <mark>.
  */
export const searchNotices = ({
  q, types, town, buildingType, architectId, letter, name, townLike,
  sort, order, page = 1, size = PAGE_SIZE, facets = true
} = {}) =>
  get('/search', {
    q,
    type: types,
    town,
    building_type: buildingType,
    name,
    town_like: townLike,
    architect_id: architectId,
    letter,
    sort,
    order,
    page,
    size,
    facets
  })

/** Search status: instance configured, reachable, index built. */
export const getSearchStatus = () => get('/search/status')

export const FULLTEXT_ENABLED =
  String(import.meta.env.VITE_APP_FEATURE_FULLTEXT).toLowerCase() === 'true'

export { PAGE_SIZE }
