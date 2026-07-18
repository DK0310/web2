import http from './http'

// Thin wrappers around the REST endpoints, using the shared axios instance (which
// attaches the auth token). Each returns the response data directly so views can
// `const words = await api.list()` without digging into `res.data`.
export default {
  // GET /words  — optional { search, category } become query-string params
  list(params = {}) {
    return http.get('/words', { params }).then((res) => res.data)
  },
  // GET /words/:id
  get(id) {
    return http.get(`/words/${id}`).then((res) => res.data)
  },
  // POST /words
  create(word) {
    return http.post('/words', word).then((res) => res.data)
  },
  // PUT /words/:id
  update(id, word) {
    return http.put(`/words/${id}`, word).then((res) => res.data)
  },
  // Star / unstar a word — a small helper over update() (Phase 6c favorites).
  toggleFavorite(id, favorite) {
    return http.put(`/words/${id}`, { favorite }).then((res) => res.data)
  },
  // DELETE /words/:id
  remove(id) {
    return http.delete(`/words/${id}`).then((res) => res.data)
  },
  // GET /words/stats/summary  (used later by the Stats page)
  stats() {
    return http.get('/words/stats/summary').then((res) => res.data)
  },
}
