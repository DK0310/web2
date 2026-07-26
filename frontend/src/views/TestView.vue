<template>
  <section class="quiz">
    <h1>Test Yourself</h1>

    <p v-if="loading" class="muted">Loading words…</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="words.length < 4" class="empty">
      You need at least 4 words to take the quiz. Add some on the Add Word page.
    </p>

    <!--
      The quiz has three stages and phase says which one is showing: setup while
      you pick the options, playing during the questions, done at the end.
      Stage 1, the options.
    -->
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

      <!-- Past scores, kept in the browser so they survive a refresh. -->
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

    <!-- Stage 2, one question at a time. -->
    <div v-else-if="phase === 'playing'" class="quiz__play">
      <div class="quiz__meta">
        <span>Question {{ current + 1 }} / {{ questions.length }}</span>
        <span>Score: {{ score }}</span>
      </div>

      <div>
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

    <!-- Stage 3, the final score. -->
    <div v-else-if="phase === 'done'" class="quiz__done">
      <div class="quiz__result">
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

// Shuffles an array using the Fisher-Yates method: walk backwards through it and
// swap each item with a random earlier one. It copies first so the original array
// is left alone. Used for both the question order and the answer buttons.
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const QUIZ_LENGTH = 10 // questions per quiz
const HISTORY_KEY = 'vocab-quiz-history' // the name the scores are saved under

export default {
  name: 'TestView',
  data() {
    return {
      words: [],
      loading: true,
      error: '',
      quizLength: QUIZ_LENGTH,
      // Which stage the quiz is at: setup, then playing, then done.
      phase: 'setup',
      target: 'french', // the language being translated into
      targets: [
        { value: 'french', label: 'French' },
        { value: 'japanese', label: 'Japanese' },
      ],
      mode: 'all', // 'all' uses every word, 'weak' only the badly known ones
      starting: false, // true while the weak words are being fetched
      startError: '', // shown if the quiz cannot be started
      questions: [], // all the questions, worked out before the quiz begins
      answers: [], // what was answered, sent to the server at the end
      current: 0, // which question we are on
      score: 0,
      answered: false, // true once this question has been answered
      selected: null, // which button was clicked, so it can be marked red
      lastCorrect: false,
      history: [], // recent scores, newest first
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
    // A short code saved with the result so the Stats page knows which way round
    // the quiz was.
    direction() {
      return this.target === 'japanese' ? 'en-ja' : 'en-fr'
    },
    // If the browser has no speech the Listen buttons are hidden instead of
    // sitting there doing nothing.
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
    // The highest score in the saved history, shown as a personal best.
    bestScore() {
      return this.history.reduce((max, h) => Math.max(max, h.score), 0)
    },
  },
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
      // Decide which words the questions come from. Weak mode asks the server,
      // because only it knows how well each word has been answered before.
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
      // A word is no use as a question if it has no translation in the language
      // being tested. Without this check the quiz would build questions where the
      // answer and all the wrong options were empty, so you would see one blank
      // button instead of four.
      const usable = pool.filter((w) => w[this.target])
      if (usable.length < 4) {
        this.startError = `Not enough words with a ${this.targetLabel} translation to build a quiz — at least 4 are needed, found ${usable.length}.`
        return
      }
      this.questions = this.buildQuestions(usable)
      this.answers = []
      this.current = 0
      this.score = 0
      this.answered = false
      this.selected = null
      this.phase = 'playing'
    },
    // Makes the ten questions. Shuffling and taking the first ten means no word is
    // asked twice. If there are fewer than ten words to choose from it has to
    // repeat some, otherwise the quiz would be short.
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
    // Builds one question: an English word plus four buttons, the right answer and
    // three wrong ones. The wrong ones are taken from the full word list rather
    // than the quiz pool, so weak mode still has enough to choose from.
    buildQuestion(word) {
      const correct = word[this.target]
      // Wrong answers are other words' translations. The Set removes duplicates,
      // and the filter drops blanks and anything equal to the right answer, which
      // would otherwise show the correct word twice.
      const others = [
        ...new Set(this.words.filter((w) => w._id !== word._id).map((w) => w[this.target])),
      ].filter((v) => v && v !== correct)
      const distractors = shuffle(others).slice(0, 3)
      return {
        wordId: word._id, // needed so the server knows which word was answered
        prompt: word.english,
        category: word.category,
        correct,
        // Shuffled, or the answer would always be in the same place.
        options: shuffle([correct, ...distractors]),
      }
    },
    choose(opt) {
      if (this.answered) return // stops a second click changing the answer
      this.selected = opt
      this.answered = true
      this.lastCorrect = opt === this.question.correct
      if (this.lastCorrect) this.score++
      // Kept in a list and sent off together at the end, rather than one request
      // per question.
      this.answers.push({ wordId: this.question.wordId, correct: this.lastCorrect })
    },
    sayPrompt() {
      speak(this.question.prompt, 'english')
    },
    sayAnswer() {
      speak(this.question.correct, this.target)
    },
    // Decides the colour of each button once an answer has been given: the right
    // one turns green, and the one that was picked turns red if it was wrong.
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
        this.saveResult() // save the score in the browser
        this.submitToBackend() // and in the database, for the Stats page
      }
    },
    // Sends the finished quiz to the server, which stores it and updates how well
    // each word is known.
    async submitToBackend() {
      try {
        await quizApi.submitResult({ direction: this.direction, answers: this.answers })
      } catch (err) {
        // No message on purpose. The score is already on screen and saved in the
        // browser, so interrupting with an error would be more annoying than
        // useful. The only cost is that this one quiz misses off the Stats page.
      }
    },
    reset() {
      this.phase = 'setup'
    },
    // --- Saving scores in the browser ---
    loadHistory() {
      try {
        const raw = localStorage.getItem(HISTORY_KEY)
        // Everything in localStorage is text, so it has to be parsed back.
        this.history = raw ? JSON.parse(raw) : []
      } catch (err) {
        this.history = [] // if the saved data is unreadable, just start again
      }
    },
    saveResult() {
      const entry = {
        score: this.score,
        total: this.questions.length,
        targetLabel: this.targetLabel,
        at: Date.now(),
      }
      // Put the new score at the front and keep only the five most recent.
      this.history = [entry, ...this.history].slice(0, 5)
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(this.history))
      } catch (err) {
        // Storage can be turned off, for example in a private window. Not worth
        // an error message, since the score is still on the screen.
      }
    },
    // Turns a saved timestamp into something readable like "5 min ago".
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

// The Listen button. It is a word rather than a speaker icon, so there is nothing
// to guess at, and it is underlined so it reads as something you can click.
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
// After answering, the Listen button needs its own line above the Next button.
.quiz__listen--block {
  display: inline-block;
  margin: 0 0 16px;
}

// --- Past scores ---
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

// --- The question screen ---
.quiz__meta {
  display: flex;
  justify-content: space-between;
  color: var(--muted);
  font-size: var(--text-sm);
  padding-bottom: 12px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--rule);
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
  // How the buttons look after answering. There is written feedback underneath as
  // well, so the colour is never the only thing telling you the result.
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

// --- The score at the end ---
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
