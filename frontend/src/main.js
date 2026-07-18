import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// Apply the saved light/dark theme before the app mounts (sets data-theme on <html>).
import './stores/theme'

// Self-hosted fonts (bundled, no CDN) — Source Serif 4 for headwords/headings,
// Inter for UI chrome. See DESIGN direction: editorial / dictionary.
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/inter'

import './assets/styles/main.scss'

// Mount the app with the router installed.
createApp(App).use(router).mount('#app')
