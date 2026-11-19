#!/usr/bin/env node
/**
 * Pilote de l'application, sur le modèle de manage.py de architectes-app :
 *
 *   yarn serve   --config local
 *   yarn build   --config prod
 *   yarn preview --config prod
 *   yarn settings --config dev
 *
 * Les noms de configuration sont ceux de l'API (local, dev, staging, prod), avec la même valeur par
 * défaut. Vite, lui, raisonne en « modes » et refuse « local » comme nom de mode — il est réservé au
 * suffixe .local de ses fichiers d'environnement. Ce script fait donc la traduction, et dit à chaque
 * lancement quel fichier il a lu.
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RACINE = path.dirname(fileURLToPath(import.meta.url))

const DEFAULT_CONFIG = 'dev'

/** nom de configuration (API) → mode Vite, c'est-à-dire fichier .env.<mode> */
const MODES = {
  local: 'development',
  dev: 'dev',
  staging: 'staging',
  prod: 'production'
}

const COMMANDES = {
  serve: { vite: [], texte: 'serveur de développement' },
  build: { vite: ['build'], texte: 'compilation' },
  preview: { vite: ['preview'], texte: 'relecture de dist/' },
  // « config » est une commande de yarn : la nôtre s'appelle settings
  settings: { vite: null, texte: 'affiche la configuration lue et la valide' }
}

const rouge = (t) => `\x1b[31;1m${t}\x1b[0m`
const gras = (t) => `\x1b[1m${t}\x1b[0m`

function usage (message) {
  if (message) console.error(`\n${rouge(message)}`)
  console.error(`
Usage : yarn <commande> [--config <nom>] [options vite…]

Commandes  ${Object.entries(COMMANDES).map(([c, d]) => `${c} (${d.texte})`).join('\n             ')}
Configs    ${Object.keys(MODES).join(', ')}  [défaut : ${DEFAULT_CONFIG}]

Exemples   yarn serve --config local
           yarn build --config prod
           yarn settings --config prod
`)
  process.exit(message ? 1 : 0)
}

// ------------------------------------------------------------------ arguments
const argv = process.argv.slice(2)
if (argv.includes('--help') || argv.includes('-h')) usage()

const commande = argv[0] && !argv[0].startsWith('-') ? argv[0] : null
if (!commande) usage('Commande absente.')
if (!(commande in COMMANDES)) usage(`Commande inconnue : « ${commande} ».`)

const reste = argv.slice(1)
let config = DEFAULT_CONFIG
const passants = []
for (let i = 0; i < reste.length; i += 1) {
  const arg = reste[i]
  if (arg === '--config') {
    config = reste[i + 1]
    i += 1
  } else if (arg.startsWith('--config=')) {
    config = arg.slice('--config='.length)
  } else {
    passants.push(arg)
  }
}

if (!config) usage('L’option --config attend un nom de configuration.')
if (!(config in MODES)) {
  usage(`Configuration inconnue : « ${config} ». Valeurs possibles : ${Object.keys(MODES).join(', ')}.`)
}

const mode = MODES[config]
const fichier = `.env.${mode}`
if (!existsSync(path.join(RACINE, fichier))) {
  usage(`Le fichier ${fichier} est absent : la configuration « ${config} » n’est pas déclarée.`)
}

console.log(`⚡ Loading application with config : ${gras(config)} (mode Vite « ${mode} », fichier ${fichier})`)

// --------------------------------------------------------------- commande config
if (commande === 'settings') {
  const { loadEnv } = await import('vite')
  const env = loadEnv(mode, RACINE, 'VITE_')
  const largeur = Math.max(...Object.keys(env).map((k) => k.length))
  for (const [cle, valeur] of Object.entries(env).sort(([a], [b]) => a.localeCompare(b))) {
    console.log(`   ${cle.padEnd(largeur)}  ${valeur}`)
  }
  const { ViteAppConfig } = await import('./src/schema.js')
  const { prettifyError } = await import('zod')
  const verdict = ViteAppConfig.safeParse(env)
  console.log(verdict.success
    ? '\n✅ Configuration valide.'
    : `\n${rouge(prettifyError(verdict.error))}`)
  process.exit(verdict.success ? 0 : 1)
}

// ----------------------------------------------------------------- vite
const args = [...COMMANDES[commande].vite, `--mode=${mode}`, ...passants]
const vite = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['--no-install', 'vite', ...args],
  { stdio: 'inherit', cwd: RACINE }
)
vite.on('exit', (code) => process.exit(code ?? 0))
