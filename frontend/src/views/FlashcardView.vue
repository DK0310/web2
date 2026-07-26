<template>
  <section class="cards">
    <h1>Flashcards</h1>

    <p v-if="loading" class="muted">Loading words…</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="words.length === 0" class="empty">
      No words yet — add some on the <router-link :to="{ name: 'word-add' }">Add Word</router-link>
      page to start studying.
    </p>

    <template v-else>
      <!-- Choose the language on the front, whether to use only starred words,
           and reshuffle the pack. -->
      <div class="cards__controls">
        <div class="cards__group">
          <span class="cards__label">Front side:</span>
          <div class="cards__langs">
            <button
              v-for="l in langs"
              :key="l.key"
              class="btn btn--sm"
              :class="{ 'btn--secondary': front !== l.key }"
              @click="setFront(l.key)"
            >
              {{ l.label }}
            </button>
          </div>
        </div>

        <div class="cards__group">
          <button
            class="btn btn--sm"
            :class="{ 'btn--secondary': !favoritesOnly }"
            :aria-pressed="favoritesOnly"
            @click="toggleFavoritesOnly"
          >
            Favorites only
          </button>
          <button class="btn btn--sm btn--secondary" @click="shuffleDeck">Shuffle</button>
        </div>
      </div>

      <!-- There are words, but none of them are starred. -->
      <p v-if="deck.length === 0" class="empty">
        No starred words yet — star a word to build a favorites deck.
      </p>

      <template v-else>
        <p class="cards__meta">Card {{ index + 1 }} / {{ deck.length }}</p>

        <!--
          The card. Clicking it flips it over, and so do Space and Enter, so it
          can be used without a mouse. role and tabindex are needed because this
          is a div rather than a real button.
        -->
        <div
          class="fc"
          :class="{ 'is-flipped': flipped }"
          role="button"
          tabindex="0"
          :aria-pressed="flipped"
          :aria-label="flipped ? 'Card showing translations. Press to hide.' : 'Card showing ' + frontLabel + ' word ' + card[front] + '. Press to reveal translations.'"
          @click="flip"
          @keydown.space.prevent="flip"
          @keydown.enter.prevent="flip"
        >
          <div class="fc__inner">
            <!-- The front, showing just the one word you are trying to recall. -->
            <div class="fc__face fc__front">
              <span class="fc__lang">{{ frontLabel }}</span>
              <p class="fc__word">{{ card[front] }}</p>
              <button
                v-if="canSpeak"
                type="button"
                class="fc__listen"
                :aria-label="'Listen to the ' + frontLabel + ' word ' + card[front]"
                @click.stop="say(card[front], front)"
              >
                Listen
              </button>
              <span class="fc__hint">Click or press Space to reveal</span>
            </div>

            <!-- The back, showing the other two languages. -->
            <div class="fc__face fc__back">
              <ul class="fc__translations">
                <li v-for="l in backLangs" :key="l.key" class="fc__translation">
                  <span class="fc__lang">{{ l.label }}</span>
                  <span class="fc__value">{{ card[l.key] }}</span>
                  <button
                    v-if="canSpeak"
                    type="button"
                    class="fc__listen"
                    :aria-label="'Listen to the ' + l.label + ' word ' + card[l.key]"
                    @click.stop="say(card[l.key], l.key)"
                  >
                    Listen
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Move through the pack, and star the word being looked at. -->
        <div class="cards__nav">
          <button class="btn btn--secondary" :disabled="index === 0" @click="prev">Previous</button>
          <button
            type="button"
            class="cards__star"
            :class="{ 'is-on': card.favorite }"
            :aria-pressed="card.favorite"
            :aria-label="card.favorite ? 'Unstar this word' : 'Star this word'"
            @click="toggleStar"
          >
            {{ card.favorite ? 'Starred' : 'Star' }}
          </button>
          <button class="btn btn--secondary" :disabled="index === deck.length - 1" @click="next">
            Next
          </button>
        </div>

        <!-- Only appears if starring failed to save. -->
        <p v-if="starError" class="error cards__starerror">{{ starError }}</p>
      </template>
    </template>
  </section>
</template>

<script>
import api from '../api/words'
import { speak, canSpeak } from '../utils/speak'

// The three languages in the order they are shown. Written once here so the
// buttons and the back of the card stay in step.
const LANGS = [
  { key: 'english', label: 'English' },
  { key: 'french', label: 'French' },
  { key: 'japanese', label: 'Japanese' },
]

// Same shuffle as the quiz page uses, to put the pack in a random order.
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Self-paced study page: flip through the vocabulary one card at a time.
export default {
  name: 'FlashcardView',
  data() {
    return {
      words: [], // every word the user has, fetched once when the page opens
      deck: [], // the shuffled pack actually being studied
      index: 0, // which card is on screen
      flipped: false, // true when the back is showing
      front: 'english', // the language on the front of the cards
      favoritesOnly: false, // build the pack from starred words only
      langs: LANGS,
      loading: true,
      error: '',
      starError: '', // shown if starring a word fails to save
    }
  },
  computed: {
    card() {
      return this.deck[this.index] || {}
    },
    frontLabel() {
      const l = LANGS.find((x) => x.key === this.front)
      return l ? l.label : this.front
    },
    // Whatever is not on the front goes on the back.
    backLangs() {
      return LANGS.filter((l) => l.key !== this.front)
    },
    canSpeak() {
      return canSpeak()
    },
  },
  mounted() {
    this.fetchWords()
    // The arrow keys are listened for on the whole window, so they work without
    // having to click the card first.
    window.addEventListener('keydown', this.onKey)
  },
  // The listener has to be taken off again when leaving the page, or it would
  // keep running on every other page too.
  beforeUnmount() {
    window.removeEventListener('keydown', this.onKey)
  },
  methods: {
    async fetchWords() {
      this.loading = true
      this.error = ''
      try {
        this.words = await api.list()
        this.buildDeck()
      } catch (err) {
        this.error = 'Could not load words. Is the backend running?'
      } finally {
        this.loading = false
      }
    },
    // Makes the pack from whichever words are wanted, in a random order. It is
    // called again whenever the filter changes or Shuffle is pressed.
    buildDeck() {
      const pool = this.favoritesOnly ? this.words.filter((w) => w.favorite) : this.words
      this.deck = shuffle(pool)
      this.index = 0
      this.flipped = false
    },
    setFront(key) {
      this.front = key
      // Turn the card back over, otherwise swapping the language while looking at
      // the answer would give the next word away.
      this.flipped = false
    },
    toggleFavoritesOnly() {
      this.favoritesOnly = !this.favoritesOnly
      this.buildDeck()
    },
    shuffleDeck() {
      this.buildDeck()
    },
    flip() {
      this.flipped = !this.flipped
    },
    next() {
      if (this.index < this.deck.length - 1) {
        this.index++
        this.flipped = false
      }
    },
    prev() {
      if (this.index > 0) {
        this.index--
        this.flipped = false
      }
    },
    say(text, language) {
      speak(text, language)
    },
    // Stars or unstars the word on screen. Works the same way as the star on the
    // word list page.
    async toggleStar() {
      const word = this.card
      const next = !word.favorite
      this.starError = ''
      try {
        await api.toggleFavorite(word._id, next)
        // The card objects in the pack are the same objects as in words, so this
        // one line updates both.
        word.favorite = next
        // A word that has just been unstarred does not belong in a starred pack,
        // so take it out and make sure the index is still pointing at a real card.
        if (this.favoritesOnly && !next) {
          this.deck.splice(this.index, 1)
          if (this.index >= this.deck.length) this.index = Math.max(0, this.deck.length - 1)
          this.flipped = false
        }
      } catch (err) {
        // Say so rather than failing silently, otherwise the star would look like
        // it simply did not work.
        this.starError = 'Could not save that star. Please try again.'
      }
    },
    // Left and right arrows move through the pack.
    onKey(e) {
      if (this.loading || this.deck.length === 0) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        this.next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        this.prev()
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.cards {
  max-width: 560px;
}

// --- The row of options above the card ---
.cards__controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px 24px;
  padding-bottom: 22px;
  margin-bottom: 26px;
  border-bottom: 1px solid var(--rule);
}
.cards__group {
  display: flex;
  align-items: center;
  gap: 12px;
}
.cards__label {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  color: var(--ink-soft);
}
.cards__langs {
  display: flex;
  gap: 8px;
}
.cards__meta {
  color: var(--muted);
  font-size: var(--text-sm);
  margin: 0 0 18px;
}

// --- The card itself ---
// The flip is done in 3D: the two faces sit on top of each other, the back is
// pre-rotated, and turning the container 180 degrees swaps which one you see.
// backface-visibility hides whichever face is pointing away.
.fc {
  perspective: 1400px;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 4px;
    border-radius: var(--radius);
  }
}
.fc__inner {
  position: relative;
  min-height: 260px;
  transform-style: preserve-3d;
  transition: transform 240ms var(--ease);
}
.fc.is-flipped .fc__inner {
  transform: rotateY(180deg);
}
.fc__face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px 32px;
  border: 1px solid var(--rule-strong);
  border-radius: var(--radius);
  background: var(--surface);
}
.fc__back {
  transform: rotateY(180deg);
}
.fc__lang {
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--muted);
}
.fc__word {
  font-family: var(--font-serif);
  font-size: var(--text-3xl);
  font-weight: 600;
  color: var(--ink);
  text-align: center;
  margin: 0;
}
.fc__hint {
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  color: var(--muted);
  margin-top: 4px;
}

// The two translations on the back, one per line.
.fc__translations {
  list-style: none;
  margin: 0;
  padding: 0;
  width: 100%;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.fc__translation {
  display: grid;
  grid-template-columns: 44px 1fr auto;
  align-items: baseline;
  gap: 12px;
}
.fc__value {
  font-family: var(--font-serif);
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--ink);
}

// The Listen button, styled to match the one on the quiz page.
.fc__listen {
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  color: var(--ink-soft);
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  border-bottom: 1px solid var(--rule-strong);
  transition: color var(--dur) var(--ease), border-color var(--dur) var(--ease);

  &:hover {
    color: var(--accent);
    border-color: var(--accent);
  }
  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
}

// --- The row of buttons under the card ---
.cards__nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 26px;
}
.cards__starerror {
  margin: 14px 0 0;
  font-size: var(--text-sm);
}

// The star button, the same idea as the one on the word list: the wording changes
// as well as the colour, so it does not rely on colour alone.
.cards__star {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  color: var(--ink-soft);
  background: none;
  border: none;
  padding: 6px 4px;
  cursor: pointer;
  transition: color var(--dur) var(--ease);

  &::before {
    content: '\2606'; // an empty star
    margin-right: 6px;
  }
  &.is-on {
    color: var(--accent);
    font-weight: 600;
  }
  &.is-on::before {
    content: '\2605'; // a filled in star
  }
  &:hover {
    color: var(--accent);
  }
  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
    border-radius: var(--radius);
  }
}

// Some people set their computer to reduce animation, often because movement
// makes them feel unwell. The card still flips, it just does not spin.
@media (prefers-reduced-motion: reduce) {
  .fc__inner {
    transition: none;
  }
}

@media (max-width: 560px) {
  .cards__controls {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
