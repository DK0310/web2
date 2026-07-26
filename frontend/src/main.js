import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// Importing the theme store runs it, which puts the saved light or dark setting
// on the <html> tag before anything is drawn, so the page does not flash.
import './stores/theme'

// The fonts are installed as packages and bundled with the app, so it does not
// depend on a CDN. Source Serif is used for the words, Inter for everything else.
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/inter'

import './assets/styles/main.scss'

// Create the app, give it the router, and put it in the #app div in index.html.
createApp(App).use(router).mount('#app')
