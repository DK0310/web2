// Says a word out loud using the browser's own speech feature. It is built into
// the browser, so there is no backend code and no outside service involved.
// The quiz and the flashcards page both use it.

// The speech API wants a language code rather than a name, so this maps our field
// names onto the right ones.
// Japanese is stored as romaji, but asking for a Japanese voice still gives a
// better rhythm than reading it as English would. How good it sounds depends on
// which voices are installed on the computer.
const LANG_TAGS = {
  english: 'en-GB',
  french: 'fr-FR',
  japanese: 'ja-JP',
}

// Not every browser has speech, so the pages call this first and hide the Listen
// buttons if it comes back false.
export function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

// Speaks the text in one of the three languages. If speech is not available it
// simply does nothing rather than throwing an error.
export function speak(text, language) {
  if (!canSpeak() || !text) return
  const synth = window.speechSynthesis
  synth.cancel() // stop whatever is already talking, so quick clicks feel responsive
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = LANG_TAGS[language] || 'en-GB'
  utter.rate = 0.95 // slightly slow, since the point is to hear the pronunciation
  synth.speak(utter)
}
