import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { prettifyError } from 'zod'

import path from 'path'

import { ViteAppConfig } from './src/schema'
import { redText } from './src/composables/nodeUtils.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())

  // la configuration est vérifiée avant toute compilation
  const parsedEnv = ViteAppConfig.safeParse(env)
  if (!parsedEnv.success) {
    const prettyError = prettifyError(parsedEnv.error)
    console.error(`\nErreurs dans le fichier .env.${mode} :\n\n`, redText(prettyError), '\n')
    process.exit(1)
  }

  return {
    base: env.VITE_APP_APP_ROOT_URL,
    plugins: [vue()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src')
      },
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    optimizeDeps: {
      include: ['vue']
    },
    server: {
      port: 5173,
      strictPort: false
    }
  }
})
