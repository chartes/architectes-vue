import '@fontsource/bodoni-moda/400.css'
import '@fontsource/bodoni-moda/600.css'
import '@fontsource/jost/400.css'
import '@fontsource/jost/500.css'
import '@fontsource/jost/600.css'

import '@/assets/css/main.css'

import { createApp } from 'vue'

import App from '@/App.vue'
import { setFavicon } from '@/favicon'
import router from '@/router'
import store from '@/store'

// the favicon takes its colour from `--mark`, so it is set once the stylesheet is read
setFavicon()

createApp(App).use(router).use(store).mount('#app')
