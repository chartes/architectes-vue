/**
 * Validates the .env file of the current mode. The schema is strict and read by vite.config.js
 * at startup: a missing or malformed key stops the build instead of letting the app start on an
 * empty API URL.
 */
import * as z from 'zod'

const missing = (message) => ({
  error: (issue) => (issue.input === undefined ? 'Clé absente' : message)
})

const boolString = (field) =>
  z.stringFormat('strBool', (val) => ['true', 'false'].includes(val), missing(`${field} doit valoir "true" ou "false"`))

export const ViteAppConfig = z.strictObject({
  // mount point of the app (Vite base and router base)
  VITE_APP_APP_ROOT_URL: z.stringFormat('urlPath', /^\/.*$/, missing('Chemin invalide, il doit commencer par /')),

  // read API (architectes-app)
  VITE_APP_API_URL: z.url(missing('URL invalide')),
  VITE_APP_API_DOCS: z.url(missing('URL invalide')).optional(),

  // page size of the paginated indexes
  VITE_APP_PAGE_SIZE: z.coerce.number().int().min(1).max(1000),

  // full-text index: switched on once the API serves /search
  VITE_APP_FEATURE_FULLTEXT: boolString('VITE_APP_FEATURE_FULLTEXT'),

  // institutional links shown in the banner and the footer
  VITE_APP_ENC_URL: z.url(missing('URL invalide')),
  VITE_APP_ELEC_URL: z.url(missing('URL invalide')),

  // title and scientific direction, kept out of the components
  VITE_APP_TITLE: z.string().min(1, missing('Titre absent')),
  VITE_APP_BYLINE: z.string().optional()
})
