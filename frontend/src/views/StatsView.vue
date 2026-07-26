<template>
  <section class="stats">
    <h1>Statistics</h1>

    <p v-if="loading" class="muted">Loading…</p>
    <p v-else-if="error" class="error">{{ error }}</p>

    <template v-else>
      <!-- The big number at the top. -->
      <div class="stats__total">
        <span class="stats__num">{{ total }}</span>
        <span class="stats__label">words in total</span>
      </div>

      <!-- How many words in each category, with a bar to compare them. -->
      <h2 class="stats__heading">Words per category</h2>
      <p v-if="byCategory.length === 0" class="empty">No words yet — add some to see stats.</p>
      <ul v-else class="stats__bars">
        <li v-for="c in byCategory" :key="c._id" class="stats__row">
          <span class="stats__cat">{{ c._id || 'general' }}</span>
          <span class="stats__bar">
            <span class="stats__fill" :style="{ transform: `scaleX(${barScale(c.count)})` }"></span>
          </span>
          <span class="stats__count">{{ c.count }}</span>
        </li>
      </ul>

      <!-- Quiz performance: metrics derived from the user's saved quiz results -->
      <h2 class="stats__heading stats__heading--gap">Quiz performance</h2>
      <p v-if="!quiz || quiz.totalQuizzes === 0" class="empty">
        No quizzes yet — take the Test to start tracking your progress.
      </p>
      <template v-else>
        <div class="stats__metrics">
          <div class="stats__metric">
            <span class="stats__mnum">{{ quiz.totalQuizzes }}</span>
            <span class="stats__label">quizzes taken</span>
          </div>
          <div class="stats__metric">
            <span class="stats__mnum">{{ quiz.averageScorePct }}%</span>
            <span class="stats__label">average score</span>
          </div>
          <div class="stats__metric">
            <span class="stats__mnum">{{ quiz.currentStreak }}</span>
            <span class="stats__label">day streak · best {{ quiz.longestStreak }}</span>
          </div>
        </div>

        <!-- How much of today's target has been done. -->
        <div class="stats__goal">
          <div class="stats__goalhead">
            <span class="stats__cat">Today's goal</span>
            <span class="stats__count">{{ quiz.todayCount }} / {{ quiz.dailyGoal }} questions</span>
          </div>
          <span class="stats__bar">
            <span class="stats__fill" :style="{ transform: `scaleX(${goalScale})` }"></span>
          </span>
          <p v-if="goalMet" class="stats__goalmet">Daily goal reached — nice work.</p>
        </div>

        <!-- The words answered wrong most often. A short bar means more practice. -->
        <template v-if="quiz.weakWords.length">
          <h3 class="stats__subheading">Words to practise</h3>
          <ul class="stats__bars">
            <li v-for="w in quiz.weakWords" :key="w.english" class="stats__row">
              <span class="stats__cat">{{ w.english }}</span>
              <span class="stats__bar">
                <span
                  class="stats__fill"
                  :style="{ transform: `scaleX(${w.accuracyPct / 100})` }"
                ></span>
              </span>
              <span class="stats__count">{{ w.accuracyPct }}%</span>
            </li>
          </ul>
        </template>
      </template>
    </template>
  </section>
</template>

<script>
import api from '../api/words'
import quizApi from '../api/quiz'

export default {
  name: 'StatsView',
  data() {
    return {
      total: 0,
      byCategory: [], // a list of { _id: the category name, count: how many }
      quiz: null, // the quiz numbers, or null until they arrive
      loading: true,
      error: '',
    }
  },
  computed: {
    // The biggest category. Everything else is drawn as a fraction of it, so the
    // largest bar is always full width and the rest are in proportion.
    maxCount() {
      return this.byCategory.reduce((max, c) => Math.max(max, c.count), 0)
    },
    // How full the daily goal bar should be, between 0 and 1. Math.min stops it
    // overflowing once the goal has been passed.
    goalScale() {
      if (!this.quiz || !this.quiz.dailyGoal) return 0
      return Math.min(1, this.quiz.todayCount / this.quiz.dailyGoal)
    },
    goalMet() {
      return this.quiz && this.quiz.todayCount >= this.quiz.dailyGoal
    },
  },
  // The numbers are fetched fresh each time, so they are never out of date.
  mounted() {
    this.fetchStats()
  },
  methods: {
    async fetchStats() {
      this.loading = true
      this.error = ''
      try {
        // Two separate endpoints are needed. Promise.all starts both at once
        // instead of waiting for the first to finish, so the page loads faster.
        const [words, quiz] = await Promise.all([api.stats(), quizApi.stats()])
        this.total = words.total
        this.byCategory = words.byCategory
        this.quiz = quiz
      } catch (err) {
        this.error = 'Could not load statistics. Is the backend running?'
      } finally {
        this.loading = false
      }
    },
    // Works out how wide one category's bar should be compared to the biggest.
    barScale(count) {
      if (!this.maxCount) return 0
      return count / this.maxCount
    },
  },
}
</script>

<style lang="scss" scoped>
.stats {
  max-width: 620px;
}
// The total at the top, set apart by a line rather than a box.
.stats__total {
  display: flex;
  align-items: baseline;
  gap: 14px;
  padding-bottom: 24px;
  margin-bottom: 32px;
  border-bottom: 2px solid var(--rule-strong);
}
.stats__num {
  font-family: var(--font-serif);
  font-size: var(--text-3xl);
  font-weight: 600;
  color: var(--ink);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.stats__label {
  color: var(--muted);
}

.stats__heading {
  font-size: var(--text-lg);
  margin-bottom: 18px;
}
// Extra space and a line where the quiz section starts, to separate the two halves.
.stats__heading--gap {
  margin-top: 40px;
  padding-top: 26px;
  border-top: 2px solid var(--rule-strong);
}
.stats__subheading {
  font-size: var(--text-base);
  color: var(--ink-soft);
  margin: 26px 0 16px;
}

// The three quiz numbers in a row. flex-wrap lets them drop onto another line
// instead of squashing on a narrow screen.
.stats__metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 20px 40px;
  margin-bottom: 30px;
}
.stats__metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stats__mnum {
  font-family: var(--font-serif);
  font-size: var(--text-2xl);
  font-weight: 600;
  color: var(--ink);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

// The daily goal uses the same bar as the categories, just with a label above it.
.stats__goal {
  margin-bottom: 8px;
}
.stats__goalhead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 10px;
}
.stats__goalmet {
  color: var(--accent);
  font-size: var(--text-sm);
  margin: 10px 0 0;
}
.stats__bars {
  list-style: none;
  margin: 0;
  padding: 0;
}
.stats__row {
  display: grid;
  grid-template-columns: 110px 1fr 32px;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}
.stats__cat {
  text-transform: capitalize;
  color: var(--ink);
}
.stats__bar {
  background: var(--rule);
  border-radius: var(--radius);
  height: 8px;
  overflow: hidden;
}
.stats__fill {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--accent);
  border-radius: var(--radius);
  // The bar is always full width and is squashed with scaleX instead of having
  // its width changed. Browsers animate transforms much more smoothly, because
  // nothing on the page has to be measured and laid out again.
  transform-origin: left center;
  transition: transform 0.4s var(--ease);
}
.stats__count {
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
  font-size: var(--text-sm);
}

// The bars appear at their final size for anyone who has asked for less animation.
@media (prefers-reduced-motion: reduce) {
  .stats__fill {
    transition: none;
  }
}
</style>
