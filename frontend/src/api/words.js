import http from './http'

// All the word API calls in one place, using the shared axios instance so they
// all get the login token. Each one hands back just the data, which means a page
// can write "const words = await api.list()" instead of dealing with res.data.
export default {
  // GET /words. Anything in params is added to the URL, e.g. ?search=cat
  list(params = {}) {
    return http.get('/words', { params }).then((res) => res.data)
  },
  // GET /words/:id, used by the edit page to fill in the form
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
  // Starring uses the same PUT route, just with the one field. It has its own
  // name here so the star buttons read clearly.
  toggleFavorite(id, favorite) {
    return http.put(`/words/${id}`, { favorite }).then((res) => res.data)
  },
  // DELETE /words/:id
  remove(id) {
    return http.delete(`/words/${id}`).then((res) => res.data)
  },
  // GET /words/stats/summary, the totals for the Stats page
  stats() {
    return http.get('/words/stats/summary').then((res) => res.data)
  },
}
