import http from './http'

// Auth endpoints. Each returns the response data ({ token, user } or { user }).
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
