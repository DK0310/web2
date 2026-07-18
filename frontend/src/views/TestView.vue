<template>
  <section class="quiz">
    <h1>Test Yourself</h1>

    <p v-if="loading" class="muted">Loading words…</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="words.length < 4" class="empty">
      You need at least 4 words to take the quiz. Add some on the Add Word page.
    </p>

    <!-- 1) SETUP: choose the target language -->
    <div v-else-if="phase === 'setup'" class="quiz__setup">
      <p class="quiz__lead">
        Answer {{ quizLength }} multiple-choice questions. You'll see an English word and
        pick the correct translation.
      </p>
      <label class="quiz__label">Translate English into:</label>
      <div class="quiz__langs">
        <button
          v-for="lang in targets"
          :key="lang.value"
          class="btn"
          :class="{ 'btn--secondary': target !== lang.value }"
          @click="target = lang.value"
        >
          {{ lang.label }}
        </button>
      </div>

      <label class="quiz__label">Practice:</label>
      <div class="quiz__langs">
        <button class="btn" :class="{ 'btn--secondary': mode !== 'all' }" @click="mode = 'all'">
          All words
        </button>
        <button class="btn" :class="{ 'btn--secondary': mode !== 'weak' }" @click="mode = 'weak'">
          My weak words
        </button>
      </div>

      <p v-if="startError" class="quiz__starterror">{{ startError }}</p>
      <button class="btn quiz__start" :disabled="starting" @click="start">
        {{ starting ? 'Loading…' : 'Start quiz' }}
      </button>

      <!-- Score history (persisted in the browser) -->
      <div v-if="history.length" class="quiz__history">
        <h2 class="quiz__history-title">Recent scores</h2>
        <ul class="quiz__history-list">
          <li v-for="(h, i) in history" :key="i" class="quiz__history-row">
            <span class="quiz__history-score">{{ h.score }} / {{ h.total }}</span>
            <span class="quiz__history-lang">{{ h.targetLabel }}</span>
            <span class="quiz__history-time">{{ timeAgo(h.at) }}</span>
          </li>
        </ul>
        <p class="quiz__best">Best: {{ bestScore }} / {{ quizLength }}</p>
      </div>
    </div>

    <!-- 2) PLAYING: one question at a time -->
    <div v-else-if="phase === 'playing'" class="quiz__play">
      <div class="quiz__meta">
        <span>Question {{ current + 1 }} / {{ questions.length }}</span>
        <span>Score: {{ score }}</span>
      </div>

      <div class="quiz__card">
        <p class="quiz__hint">Category: {{ question.category }}</p>
        <p class="quiz__prompt">{{ question.prompt }}</p>
        <button
          v-if="canSpeak"
          type="button"
          class="quiz__listen"
          :aria-label="'Listen to the English word ' + question.prompt"
          @click="sayPrompt"
        >
          Listen
        </button>
        <p class="quiz__ask">Choose the {{ targetLabel }} translation:</p>

        <div class="quiz__options">
          <button
            v-for="opt in question.options"
            :key="opt"
            class="quiz__option"
            :class="optionClass(opt)"
            :disabled="answered"
            @click="choose(opt)"
          >
            {{ opt }}
          </button>
        </div>

        <div v-if="answered" class="quiz__feedback">
          <p v-if="lastCorrect" class="quiz__correct">Correct.</p>
          <p v-else class="quiz__wrong">
            Not quite — the answer is <strong>{{ question.correct }}</strong>.
          </p>
          <button
            v-if="canSpeak"
            type="button"
            class="quiz__listen quiz__listen--block"
            :aria-label="'Hear the ' + targetLabel + ' pronunciation of ' + question.correct"
            @click="sayAnswer"
          >
            Hear it in {{ targetLabel }}
          </button>
          <button class="btn" @click="next">
            {{ current + 1 < questions.length ? 'Next question' : 'See result' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 3) DONE: final score -->
    <div v-else-if="phase === 'done'" class="quiz__done">
      <div class="quiz__card quiz__result">
        <p class="quiz__score">{{ score }} / {{ questions.length }}</p>
        <p class="quiz__msg">{{ resultMessage }}</p>
        <p class="quiz__best">Best: {{ bestScore }} / {{ quizLength }}</p>
        <button class="btn quiz__start" @click="reset">Play again</button>
      </div>
    </div>
  </section>
</template>

<script>
import api from '../api/words'
import quizApi from '../api/quiz'
import { speak, canSpeak } from '../utils/speak'

// Fisher–Yates shuffle — returns a new shuffled array (does not mutate input).
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const QUIZ_LENGTH = 10
const HISTORY_KEY = 'vocab-quiz-history' // localStorage key for past scores

export default {
  name: 'TestView',
  data() {
    return {
      words: [],
      loading: true,
      error: '',
      quizLength: QUIZ_LENGTH,
      // Quiz state machine: 'setup' → 'playing' → 'done'
      phase: 'setup',
      target: 'french', // language the player translates English into
      targets: [
        { value: 'french', label: 'French' },
        { value: 'german', label: 'German' },
      ],
      mode: 'all', // 'all' = random pool, 'weak' = practise my weakest words
      starting: false, // loading guard while the weak-word pool is fetched
      startError: '', // inline message if a quiz can't be started
      questions: [], // precomputed list of { wordId, prompt, category, correct, options }
      answers: [], // { wordId, correct } collected during play → POSTed at the end
      current: 0,
      score: 0,
      answered: false, // has the player answered the current question?
      selected: null, // the option the player clicked
      lastCorrect: false,
      history: [], // past quiz results, newest first (persisted in localStorage)
    }
  },
  computed: {
    question() {
      return this.questions[this.current] || {}
    },
    targetLabel() {
      const t = this.targets.find((x) => x.value === this.target)
      return t ? t.label : this.target
    },
    // Direction code stored with each quiz result: 'en-fr' or 'en-de'.
    direction() {
      return this.target === 'german' ? 'en-de' : 'en-fr'
    },
    // Whether this browser can do audio pronunciation (hides the Listen buttons if not).
    canSpeak() {
      return canSpeak()
    },
    resultMessage() {
      const pct = this.score / this.questions.length
      if (pct === 1) return 'Perfect score.'
      if (pct >= 0.7) return 'Well done!'
      if (pct >= 0.4) return 'Keep practising.'
      return 'Plenty of room to improve — try again!'
    },
    // Best score among the saved history (for a "personal best" line).
    bestScore() {
      return this.history.reduce((max, h) => Math.max(max, h.score), 0)
    },
  },
  // Load the word pool + past scores when the page opens.
  mounted() {
    this.fetchWords()
    this.loadHistory()
  },
  methods: {
    async fetchWords() {
      this.loading = true
      this.error = ''
      try {
        this.words = await api.list()
      } catch (err) {
        this.error = 'Could not load words. Is the backend running?'
      } finally {
        this.loading = false
      }
    },
    async start() {
      this.startError = ''
      // Choose the prompt pool: all words, or the user's weakest words (from the API).
      let pool = this.words
      if (this.mode === 'weak') {
        this.starting = true
        try {
          pool = await quizApi.weakWords()
        } catch (err) {
          this.startError = 'Could not load your weak words. Try again.'
          return
        } finally {
          this.starting = false
        }
        if (pool.length < 4) {
          this.startError =
            'Not enough practised words yet — play an "All words" quiz first to build up your weak list.'
          return
        }
      }
      this.questions = this.buildQuestions(pool)
      this.answers = []
      this.current = 0
      this.score = 0
      this.answered = false
      this.selected = null
      this.phase = 'playing'
    },
    // Build QUIZ_LENGTH questions from `pool`. Prompts are unique where possible; only
    // repeat if the pool has fewer than QUIZ_LENGTH words.
    buildQuestions(pool) {
      let items = shuffle(pool)
      if (items.length >= QUIZ_LENGTH) {
        items = items.slice(0, QUIZ_LENGTH)
      } else {
        while (items.length < QUIZ_LENGTH) {
          items.push(pool[Math.floor(Math.random() * pool.length)])
        }
      }
      return items.map((word) => this.buildQuestion(word))
    },
    // One question: the English prompt + 4 options (1 correct + 3 distractors) in the target language.
    // Distractors always come from the full word set so there are enough options even in weak mode.
    buildQuestion(word) {
      const correct = word[this.target]
      // Distractors come from other words' translations, de-duplicated and minus the correct one.
      const others = [
        ...new Set(this.words.filter((w) => w._id !== word._id).map((w) => w[this.target])),
      ].filter((v) => v && v !== correct)
      const distractors = shuffle(others).slice(0, 3)
      return {
        wordId: word._id, // recorded per answer so the backend can update accuracy counters
        prompt: word.english,
        category: word.category,
        correct,
        options: shuffle([correct, ...distractors]),
      }
    },
    choose(opt) {
      if (this.answered) return // ignore extra clicks once answered
      this.selected = opt
      this.answered = true
      this.lastCorrect = opt === this.question.correct
      if (this.lastCorrect) this.score++
      // Record the outcome so the backend can update this word's accuracy counters.
      this.answers.push({ wordId: this.question.wordId, correct: this.lastCorrect })
    },
    // Speak the English prompt aloud (audio pronunciation).
    sayPrompt() {
      speak(this.question.prompt, 'english')
    },
    // Speak the correct translation aloud in the target language.
    sayAnswer() {
      speak(this.question.correct, this.target)
    },
    // Colour the option buttons after answering: green = correct, red = the wrong one picked.
    optionClass(opt) {
      if (!this.answered) return ''
      if (opt === this.question.correct) return 'is-correct'
      if (opt === this.selected) return 'is-wrong'
      return ''
    },
    next() {
      if (this.current + 1 < this.questions.length) {
        this.current++
        this.answered = false
        this.selected = null
      } else {
        this.phase = 'done'
        this.saveResult() // record the finished quiz in the local history
        this.submitToBackend() // persist to the DB so the Stats page reflects it
      }
    },
    // Send the finished quiz to the API (updates per-word accuracy + quiz stats).
    // Non-fatal: if it fails, the local result still shows — Stats just misses this run.
    async submitToBackend() {
      try {
        await quizApi.submitResult({ direction: this.direction, answers: this.answers })
      } catch (err) {
        /* ignore — offline/again later; the localStorage history is the fallback */
      }
    },
    reset() {
      this.phase = 'setup'
    },
    // --- Score history (localStorage) ---
    loadHistory() {
      try {
        const raw = localStorage.getItem(HISTORY_KEY)
        this.history = raw ? JSON.parse(raw) : []
      } catch (err) {
        this.history = [] // corrupt/unavailable storage → start fresh
      }
    },
    saveResult() {
      const entry = {
        score: this.score,
        total: this.questions.length,
        targetLabel: this.targetLabel,
        at: Date.now(),
      }
      // Newest first, keep the last 5.
      this.history = [entry, ...this.history].slice(0, 5)
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(this.history))
      } catch (err) {
        /* ignore storage errors (e.g. private mode) */
      }
    },
    // Rough "x min ago" label for a timestamp.
    timeAgo(ts) {
      const s = Math.round((Date.now() - ts) / 1000)
      if (s < 60) return 'just now'
      const m = Math.round(s / 60)
      if (m < 60) return `${m} min ago`
      const h = Math.round(m / 60)
      if (h < 24) return `${h} h ago`
      return `${Math.round(h / 24)} d ago`
    },
  },
}
</script>

<style lang="scss" scoped>
.quiz {
  max-width: 540px;
}
.quiz__lead {
  color: var(--ink-soft);
  font-size: var(--text-lg);
  margin-bottom: 24px;
}
.quiz__label {
  display: block;
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--ink-soft);
  margin-bottom: 10px;
}
.quiz__langs {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
}
.quiz__start {
  width: 100%;
}
.quiz__start:disabled {
  opacity: 0.6;
  cursor: default;
}
.quiz__starterror {
  color: var(--danger);
  font-size: var(--text-sm);
  margin: 0 0 16px;
}

// "Listen" — a quiet sans text button (not an icon/emoji), underlined like a link.
.quiz__listen {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  color: var(--ink-soft);
  background: none;
  border: none;
  padding: 0;
  margin: 4px 0 18px;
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
// In the feedback area the Listen control sits on its own line above the Next button.
.quiz__listen--block {
  display: inline-block;
  margin: 0 0 16px;
}

// --- Score history ---
.quiz__history {
  margin-top: 40px;
  border-top: 2px solid var(--rule-strong);
  padding-top: 22px;
}
.quiz__history-title {
  font-size: var(--text-lg);
  margin-bottom: 14px;
}
.quiz__history-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.quiz__history-row {
  display: grid;
  grid-template-columns: 74px 1fr auto;
  align-items: baseline;
  gap: 12px;
  padding: 9px 0;
  border-bottom: 1px solid var(--rule);
  font-size: var(--text-sm);
}
.quiz__history-score {
  font-family: var(--font-serif);
  font-weight: 600;
  color: var(--ink);
}
.quiz__history-lang {
  color: var(--ink-soft);
}
.quiz__history-time {
  color: var(--muted);
}
.quiz__best {
  margin: 14px 0 0;
  font-weight: 500;
  color: var(--accent);
}

// --- Playing ---
.quiz__meta {
  display: flex;
  justify-content: space-between;
  color: var(--muted);
  font-size: var(--text-sm);
  padding-bottom: 12px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--rule);
}
.quiz__card {
  // card-less: the word sits in space, no box
}
.quiz__hint {
  color: var(--muted);
  font-size: var(--text-sm);
  margin: 0 0 8px;
  text-transform: capitalize;
}
.quiz__prompt {
  font-family: var(--font-serif);
  font-size: var(--text-3xl);
  font-weight: 600;
  color: var(--ink);
  margin: 0 0 6px;
}
.quiz__ask {
  color: var(--ink-soft);
  margin: 0 0 20px;
}

.quiz__options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.quiz__option {
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  color: var(--ink);
  cursor: pointer;
  padding: 16px;
  text-align: left;
  border: 1px solid var(--rule-strong);
  border-radius: var(--radius);
  background: var(--surface);
  transition: border-color var(--dur) var(--ease), background var(--dur) var(--ease);

  &:hover:not(:disabled) {
    border-color: var(--accent);
  }
  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  &:disabled {
    cursor: default;
  }
  // Feedback states after answering (colour + these are paired with text feedback below)
  &.is-correct {
    background: var(--success-tint);
    border-color: var(--success);
    color: var(--success);
    font-weight: 600;
  }
  &.is-wrong {
    background: var(--danger-tint);
    border-color: var(--danger);
    color: var(--danger);
    font-weight: 600;
  }
}

.quiz__feedback {
  margin-top: 22px;
}
.quiz__correct {
  color: var(--success);
  font-weight: 600;
  margin: 0 0 14px;
}
.quiz__wrong {
  color: var(--danger);
  margin: 0 0 14px;
}

// --- Result ---
.quiz__result {
  text-align: left;
}
.quiz__score {
  font-family: var(--font-serif);
  font-size: var(--text-3xl);
  font-weight: 600;
  color: var(--ink);
  margin: 0;
}
.quiz__msg {
  color: var(--ink-soft);
  margin: 6px 0 4px;
}
.quiz__done .quiz__start {
  margin-top: 26px;
}
</style>
