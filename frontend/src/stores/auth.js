import { reactive } from 'vue'

// Simple reactive auth store — no Pinia (per the project's "simple state" architecture).
// Components read `auth.user` / `auth.isAuthenticated` directly. The token + user are
// mirrored to localStorage so a page refresh keeps you signed in.
const TOKEN_KEY = 'vocab-token'
const USER_KEY = 'vocab-user'

export const auth = reactive({
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),

  get isAuthenticated() {
    return Boolean(this.token)
  },

  // Called after a successful login/register.
  setAuth(token, user) {
    this.token = token
    this.user = user
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  logout() {
    this.token = ''
    this.user = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },
})
