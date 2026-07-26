import { reactive } from 'vue'

// A small store holding who is logged in. The masthead and the pages both need
// this, so it cannot just live in one component. reactive() means Vue redraws
// anything using it when it changes. There is no Pinia here because the app only
// shares two tiny bits of state, so a plain object is enough.
// The token is also kept in localStorage, otherwise refreshing would log you out.
const TOKEN_KEY = 'vocab-token'
const USER_KEY = 'vocab-user'

export const auth = reactive({
  // Read straight back out of localStorage when the app starts.
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),

  // A getter, so templates can just write auth.isAuthenticated.
  get isAuthenticated() {
    return Boolean(this.token)
  },

  // Called by the login and register pages once the server sends a token back.
  setAuth(token, user) {
    this.token = token
    this.user = user
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  // Clears both the store and localStorage, so nothing is left behind.
  logout() {
    this.token = ''
    this.user = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },
})
