import { reactive } from 'vue'

// Simple reactive theme store — no Pinia (matches the project's "simple state").
// Light is the default; the user can opt into dark, and the choice is remembered
// in localStorage. The active theme is expressed as data-theme on <html>, which the
// dark token block in main.scss keys off. See DESIGN.md.
const THEME_KEY = 'vocab-theme'

// Apply the chosen theme to the document root so the CSS tokens switch.
function apply(mode) {
  document.documentElement.dataset.theme = mode
}

export const theme = reactive({
  // Default to light unless the user previously chose dark.
  mode: localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light',

  get isDark() {
    return this.mode === 'dark'
  },

  set(mode) {
    this.mode = mode
    localStorage.setItem(THEME_KEY, mode)
    apply(mode)
  },

  toggle() {
    this.set(this.isDark ? 'light' : 'dark')
  },
})

// Apply immediately on load so the saved theme is active before the first paint.
apply(theme.mode)
