// Audio pronunciation helper (Phase 6c) — speaks a word aloud in the correct
// language voice using the browser's built-in Web Speech API (no backend, no
// external service). Used by the quiz and the flashcards page.

// Map our human-language field names to BCP-47 locale tags so the browser picks
// an appropriate voice/accent.
const LANG_TAGS = {
  english: 'en-GB',
  french: 'fr-FR',
  german: 'de-DE',
}

// True if this browser supports speech synthesis at all.
export function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

// Speak `text` in the given language ('english' | 'french' | 'german').
// No-ops safely if speech synthesis is unavailable.
export function speak(text, language) {
  if (!canSpeak() || !text) return
  const synth = window.speechSynthesis
  synth.cancel() // stop anything already speaking so clicks feel responsive
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = LANG_TAGS[language] || 'en-GB'
  utter.rate = 0.95 // a touch slower — this is for learning pronunciation
  synth.speak(utter)
}
