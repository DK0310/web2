import axios from 'axios'
import { auth } from '../stores/auth'

// Shared axios instance for the whole app — one place for the base URL (DRY) and
// for attaching the auth token / handling expired sessions.
const http = axios.create({
  baseURL: 'http://localhost:3000/api',
})

// Attach the JWT to every request while logged in.
http.interceptors.request.use((config) => {
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  return config
})

// If a request comes back 401 while we thought we were logged in, the token is
// invalid/expired → clear it and send the user to the login page. (We hard-redirect
// with window.location to avoid a router↔api import cycle.)
http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401 && auth.isAuthenticated) {
      auth.logout()
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login')
      }
    }
    return Promise.reject(err)
  }
)

export default http
