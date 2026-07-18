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
      <!-- Deck controls: which language shows on the front, favourites-only, shuffle -->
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

      <!-- Empty favourites deck -->
      <p v-if="deck.length === 0" class="empty">
        No starred words yet — star a word to build a favorites deck.
      </p>

      <template v-else>
        <p class="cards__meta">Card {{ index + 1 }} / {{ deck.length }}</p>

        <!-- The flashcard. Click / Space / Enter flips it; ← → move through the deck. -->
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
            <!-- Front: the prompt word in the chosen language -->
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

            <!-- Back: the other two languages -->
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

        <!-- Navigation + star -->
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
      </template>
    </template>
  </section>
</template>

<script>
import api from '../api/words'
import { speak, canSpeak } from '../utils/speak'

// The three human languages, in display order (labels for the UI).
const LANGS = [
  { key: 'english', label: 'English' },
  { key: 'french', label: 'French' },
  { key: 'german', label: 'German' },
]

// Fisher–Yates shuffle — returns a new array (does not mutate the input).
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Self-paced study page: flip through the vocabulary one card at a time (Phase 6c).
export default {
  name: 'FlashcardView',
  data() {
    return {
      words: [], // all of the user's words (fetched once)
      deck: [], // the current ordered/filtered set being studied
      index: 0, // position in the deck
      flipped: false, // is the current card showing its back?
      front: 'english', // which language shows on the front
      favoritesOnly: false, // restrict the deck to starred words
      langs: LANGS,
      loading: true,
      error: '',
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
    // The two languages shown on the back (everything except the front language).
    backLangs() {
      return LANGS.filter((l) => l.key !== this.front)
    },
    canSpeak() {
      return canSpeak()
    },
  },
  mounted() {
    this.fetchWords()
    // Arrow keys move through the deck (Space/Enter flip is handled on the card).
    window.addEventListener('keydown', this.onKey)
  },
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
    // Build the study deck from the current filters, shuffled for variety.
    buildDeck() {
      const pool = this.favoritesOnly ? this.words.filter((w) => w.favorite) : this.words
      this.deck = shuffle(pool)
      this.index = 0
      this.flipped = false
    },
    setFront(key) {
      this.front = key
      this.flipped = false // start each new front side face-up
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
    // Star / unstar the current word (persists via PUT; keeps the local copy in sync).
    async toggleStar() {
      const word = this.card
      const next = !word.favorite
      try {
        await api.toggleFavorite(word._id, next)
        word.favorite = next // reflect immediately; also updates the master list entry
        // If we're viewing a favorites-only deck and just unstarred, drop it from the deck.
        if (this.favoritesOnly && !next) {
          this.deck.splice(this.index, 1)
          if (this.index >= this.deck.length) this.index = Math.max(0, this.deck.length - 1)
          this.flipped = false
        }
      } catch (err) {
        /* ignore — a failed star just leaves the previous state */
      }
    },
    // Keyboard navigation across the deck.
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

// --- Controls ---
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

// --- Flip card ---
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

// Back: the two translations, stacked as dictionary-style rows.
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

// Quiet "Listen" text button (no icon/emoji) — shared look with the quiz.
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

// --- Navigation row ---
.cards__nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 26px;
}
// Star toggle: text label (filled/hollow star drawn in ::before), never colour-only.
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
    content: '\2606'; // ☆ hollow star
    margin-right: 6px;
  }
  &.is-on {
    color: var(--accent);
    font-weight: 600;
  }
  &.is-on::before {
    content: '\2605'; // ★ filled star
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
