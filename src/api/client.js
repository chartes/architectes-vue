import axios from 'axios'

/** Single HTTP client. Base URL comes from the current .env, validated by src/schema.js. */
export const client = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL,
  timeout: 30000,
  headers: { Accept: 'application/json' },
  // FastAPI expects repeated params ("type=architect&type=person"); indexes: null drops the
  // brackets axios would add.
  paramsSerializer: { indexes: null }
})

/** Drops empty params so the API never sees "?name=&letter=". */
export const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)
    )
  )

export async function get (path, params) {
  const { data } = await client.get(path, { params: cleanParams(params) })
  return data
}

/** Readable message, displayed as is by the views. */
export function errorMessage (error) {
  if (error?.response?.status === 404) return 'Cette notice n’existe pas.'
  if (error?.response) return `L’API a répondu ${error.response.status}.`
  if (error?.code === 'ECONNABORTED') return 'L’API ne répond pas (délai dépassé).'
  return 'L’API est injoignable. Vérifier VITE_APP_API_URL et que architectes-app tourne.'
}
