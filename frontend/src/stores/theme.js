import { reactive } from 'vue'

// Remembers whether the user wants the light or dark theme. Built the same way as
// the auth store: a reactive object plus localStorage so the choice survives a
// refresh. Light is the default if nothing has been chosen.
const THEME_KEY = 'vocab-theme'

// Sets data-theme="light" or "dark" on the <html> tag. main.scss has a block of
// colours for the dark case, so changing this attribute swaps the whole palette
// without any component needing to know about it.
function apply(mode) {
  document.documentElement.dataset.theme = mode
}

export const theme = reactive({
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

// Runs as soon as this file is imported (main.js imports it first), so the saved
// theme is already on the page before the first thing is drawn.
apply(theme.mode)
