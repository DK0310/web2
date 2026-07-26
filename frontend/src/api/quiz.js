import http from './http'

// The quiz API calls, written the same way as words.js.
export default {
  // Sends a finished quiz as { direction, answers: [{ wordId, correct }] }.
  // The server saves it and updates how well each word is known.
  submitResult(payload) {
    return http.post('/quiz/results', payload).then((res) => res.data)
  },
  // The words the user gets wrong most, used by the weak words quiz mode.
  weakWords() {
    return http.get('/quiz/weak-words').then((res) => res.data)
  },
  // The numbers for the quiz panel on the Stats page.
  stats() {
    return http.get('/quiz/stats').then((res) => res.data)
  },
}
