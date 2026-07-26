import http from './http'

// The login and register calls. Register and login both come back with
// { token, user }, and me() just gives { user }.
export default {
  register(payload) {
    return http.post('/auth/register', payload).then((res) => res.data)
  },
  login(payload) {
    return http.post('/auth/login', payload).then((res) => res.data)
  },
  me() {
    return http.get('/auth/me').then((res) => res.data)
  },
}
