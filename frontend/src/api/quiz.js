import http from './http'

// Thin wrappers around the /api/quiz endpoints (Phase 6c), using the shared axios
// instance (which attaches the auth token). Mirrors the style of api/words.js.
export default {
  // POST /quiz/results — { direction, answers: [{ wordId, correct }] }. Records the
  // finished quiz and folds each answer into the words' accuracy counters.
  submitResult(payload) {
    return http.post('/quiz/results', payload).then((res) => res.data)
  },
  // GET /quiz/weak-words — the user's lowest-accuracy words (practice mode pool).
  weakWords() {
    return http.get('/quiz/weak-words').then((res) => res.data)
  },
  // GET /quiz/stats — quiz metrics for the Stats page (streak, average, daily goal…).
  stats() {
    return http.get('/quiz/stats').then((res) => res.data)
  },
}
