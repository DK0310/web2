import axios from 'axios'
import { auth } from '../stores/auth'

// One axios instance that the whole app shares. The API address is written here
// once, so if the backend ever moves there is only one line to change.
const http = axios.create({
  baseURL: 'http://localhost:3000/api',
})

// An interceptor runs on every request. This one adds the login token to the
// headers, which saves doing it by hand in every single API call.
http.interceptors.request.use((config) => {
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  return config
})

// This runs on every response. A 401 while we thought we were logged in means the
// token has expired, so the app logs out and goes back to the login page.
// It uses window.location instead of the router because importing the router here
// would create a loop (router imports the store, the store is used by this file).
http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401 && auth.isAuthenticated) {
      auth.logout()
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login')
      }
    }
    return Promise.reject(err) // still pass the error on so the page can show a message
  }
)

export default http
