<template>
  <section class="stats">
    <h1>Statistics</h1>

    <p v-if="loading" class="muted">Loading…</p>
    <p v-else-if="error" class="error">{{ error }}</p>

    <template v-else>
      <!-- Headline total -->
      <div class="stats__total">
        <span class="stats__num">{{ total }}</span>
        <span class="stats__label">words in total</span>
      </div>

      <!-- Per-category breakdown with simple proportional bars -->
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

      <!-- Quiz performance (Phase 6c): metrics derived from saved quiz results -->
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

        <!-- Today's practice goal -->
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

        <!-- Weakest words (accuracy so far — a short bar means more practice needed) -->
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
      byCategory: [], // [{ _id: category, count }]
      quiz: null, // quiz-performance stats from GET /api/quiz/stats (Phase 6c)
      loading: true,
      error: '',
    }
  },
  computed: {
    // Largest category count — used to scale the bars to 100%.
    maxCount() {
      return this.byCategory.reduce((max, c) => Math.max(max, c.count), 0)
    },
    // Daily-goal bar fill (0–1), capped at full.
    goalScale() {
      if (!this.quiz || !this.quiz.dailyGoal) return 0
      return Math.min(1, this.quiz.todayCount / this.quiz.dailyGoal)
    },
    goalMet() {
      return this.quiz && this.quiz.todayCount >= this.quiz.dailyGoal
    },
  },
  // Pull live numbers from the API when the page opens.
  mounted() {
    this.fetchStats()
  },
  methods: {
    async fetchStats() {
      this.loading = true
      this.error = ''
      try {
        // Word totals and quiz metrics come from two endpoints — fetch in parallel.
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
    // Bar length as a 0–1 fraction of the busiest category (drives scaleX).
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
// Headline total — a serif figure, no box.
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
// Extra top space where the Quiz-performance section begins, set off by a rule.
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

// Quiz metrics — a row of serif figures, wraps on narrow screens.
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

// Daily-goal block reuses the bar visual, with a labelled header row.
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
  transform-origin: left center;
  transition: transform 0.4s var(--ease); // scaleX — GPU-composited, no layout thrash
}
.stats__count {
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
  font-size: var(--text-sm);
}

@media (prefers-reduced-motion: reduce) {
  .stats__fill {
    transition: none;
  }
}
</style>
