<template>
  <section>
    <header class="head">
      <div>
        <h1>Words</h1>
        <p class="head__meta">{{ words.length }} {{ words.length === 1 ? 'entry' : 'entries' }}</p>
      </div>
      <router-link class="btn" :to="{ name: 'word-add' }">Add a word</router-link>
    </header>

    <!-- Filters: search (any language) + category -->
    <div class="controls">
      <input
        v-model="search"
        @input="onSearchInput"
        type="search"
        class="field field--search"
        placeholder="Search in English, French or German…"
      />
      <select v-model="category" @change="fetchWords" class="field field--filter">
        <option value="">All categories</option>
        <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
      </select>
      <button
        type="button"
        class="btn favfilter"
        :class="{ 'btn--secondary': !favoritesOnly }"
        :aria-pressed="favoritesOnly"
        @click="toggleFavoritesOnly"
      >
        Favorites only
      </button>
    </div>

    <!-- Loading / error / empty states before showing the ledger -->
    <p v-if="loading" class="muted state">Loading…</p>
    <p v-else-if="error" class="error state">{{ error }}</p>
    <p v-else-if="words.length === 0" class="empty state">
      {{ isFiltered ? 'No entries match those filters.' : 'No words yet. Add your first one.' }}
    </p>

    <div v-else class="ledger-wrap">
      <table class="ledger">
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              class="col"
              :class="{ 'col--active': sortKey === col.key }"
              :aria-sort="ariaSort(col.key)"
              role="button"
              tabindex="0"
              @click="sortBy(col.key)"
              @keydown.enter="sortBy(col.key)"
              @keydown.space.prevent="sortBy(col.key)"
            >
              <span class="col__label">{{ col.label }}</span>
              <span
                v-if="sortKey === col.key"
                class="caret"
                :class="sortDir === 1 ? 'caret--up' : 'caret--down'"
                aria-hidden="true"
              ></span>
            </th>
            <th class="col col--actions"><span class="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="word in sortedWords" :key="word._id" class="entry">
            <td class="entry__head">{{ word.english }}</td>
            <td class="entry__tr" data-label="French">{{ word.french }}</td>
            <td class="entry__tr" data-label="German">{{ word.german }}</td>
            <td class="entry__cat" data-label="Category">{{ word.category }}</td>
            <td class="entry__actions">
              <button
                type="button"
                class="star"
                :class="{ 'is-on': word.favorite }"
                :aria-pressed="word.favorite"
                :aria-label="(word.favorite ? 'Unstar ' : 'Star ') + word.english"
                @click="toggleStar(word)"
              >
                {{ word.favorite ? 'Starred' : 'Star' }}
              </button>
              <router-link class="action" :to="{ name: 'word-edit', params: { id: word._id } }">
                Edit
              </router-link>
              <button class="action action--danger" @click="remove(word)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script>
import api from '../api/words'

export default {
  name: 'WordListView',
  data() {
    return {
      words: [],
      loading: true,
      error: '',
      search: '',
      category: '', // selected category filter ('' = all)
      favoritesOnly: false, // show only starred words (?favorite=true)
      categories: [], // list of category options for the dropdown
      searchTimer: null, // debounce handle for the search box
      // Sort state — which column and direction (1 asc, -1 desc).
      sortKey: '',
      sortDir: 1,
      // Columns that can be sorted (label + the word field to sort on).
      columns: [
        { key: 'english', label: 'English' },
        { key: 'french', label: 'French' },
        { key: 'german', label: 'German' },
        { key: 'category', label: 'Category' },
      ],
    }
  },
  computed: {
    isFiltered() {
      return Boolean(this.search || this.category || this.favoritesOnly)
    },
    // A sorted copy of the words for display. Sorting is client-side so it's instant
    // and doesn't need a round-trip to the server.
    sortedWords() {
      if (!this.sortKey) return this.words
      return [...this.words].sort((a, b) => {
        const av = (a[this.sortKey] || '').toString().toLowerCase()
        const bv = (b[this.sortKey] || '').toString().toLowerCase()
        return av.localeCompare(bv) * this.sortDir
      })
    },
  },
  // Load the words + the category list as soon as the page opens.
  mounted() {
    this.fetchCategories()
    this.fetchWords()
  },
  methods: {
    async fetchWords() {
      this.loading = true
      this.error = ''
      try {
        // Build the query from the active filters. The backend matches ?search=
        // against english/french/german and ?category= exactly.
        const params = {}
        if (this.search) params.search = this.search
        if (this.category) params.category = this.category
        if (this.favoritesOnly) params.favorite = 'true'
        this.words = await api.list(params)
      } catch (err) {
        this.error = 'Could not load words. Is the backend running?'
      } finally {
        this.loading = false
      }
    },
    // Populate the category dropdown from the stats endpoint (all categories, unfiltered).
    async fetchCategories() {
      try {
        const stats = await api.stats()
        this.categories = stats.byCategory.map((c) => c._id).filter(Boolean).sort()
      } catch (err) {
        // Non-fatal: if this fails the dropdown just shows "All categories".
        this.categories = []
      }
    },
    // Debounce typing so we re-query ~300ms after the user stops, not every keystroke.
    onSearchInput() {
      clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => this.fetchWords(), 300)
    },
    // Toggle the favorites-only filter and refetch (server-side ?favorite=true).
    toggleFavoritesOnly() {
      this.favoritesOnly = !this.favoritesOnly
      this.fetchWords()
    },
    // Star / unstar a word (persists via PUT; updates the row in place).
    async toggleStar(word) {
      const next = !word.favorite
      try {
        await api.toggleFavorite(word._id, next)
        word.favorite = next
        // If we're filtered to favorites and just unstarred, drop it from the list.
        if (this.favoritesOnly && !next) {
          this.words = this.words.filter((w) => w._id !== word._id)
        }
      } catch (err) {
        alert('Could not update favorite. Please try again.')
      }
    },
    // Click a header: same column → flip direction; new column → sort ascending.
    sortBy(key) {
      if (this.sortKey === key) {
        this.sortDir *= -1
      } else {
        this.sortKey = key
        this.sortDir = 1
      }
    },
    // Accessible sort state for the active column header.
    ariaSort(key) {
      if (this.sortKey !== key) return 'none'
      return this.sortDir === 1 ? 'ascending' : 'descending'
    },
    async remove(word) {
      if (!confirm(`Delete "${word.english}"?`)) return
      try {
        await api.remove(word._id)
        // Drop it from the local list so the table updates without a refetch.
        this.words = this.words.filter((w) => w._id !== word._id)
      } catch (err) {
        alert('Delete failed. Please try again.')
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 4px;
}
.head__meta {
  margin: 0;
  color: var(--muted);
  font-size: var(--text-sm);
}

.controls {
  display: flex;
  gap: 12px;
  margin: 24px 0 20px;
}
.field {
  font: inherit;
  color: var(--ink);
  padding: 9px 12px;
  background: var(--surface);
  border: 1px solid var(--rule-strong);
  border-radius: var(--radius);
  transition: border-color var(--dur) var(--ease);

  &:focus {
    outline: none;
    border-color: var(--accent);
  }
  &::placeholder {
    color: var(--muted);
  }
  &--search {
    flex: 1;
  }
  &--filter {
    cursor: pointer;
    text-transform: capitalize;
  }
}

.state {
  padding: 8px 0;
}

// --- Editorial ledger (replaces the boxed card table) ---
.ledger-wrap {
  overflow-x: auto;
}
.ledger {
  width: 100%;
  border-collapse: collapse;
}

// Column headers — quiet sans, a strong rule beneath, click/keyboard to sort.
.col {
  text-align: left;
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  letter-spacing: 0.01em;
  color: var(--muted);
  padding: 0 16px 10px 0;
  border-bottom: 2px solid var(--rule-strong);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;

  &:hover .col__label,
  &--active .col__label {
    color: var(--ink);
  }
  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  &--actions {
    cursor: default;
    width: 1%;
  }
}
// Drawn sort caret (CSS triangle, not an icon/emoji).
.caret {
  display: inline-block;
  width: 0;
  height: 0;
  margin-left: 6px;
  vertical-align: middle;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;

  &--up {
    border-bottom: 5px solid var(--accent);
  }
  &--down {
    border-top: 5px solid var(--accent);
  }
}

// Entry rows — hairline divider, serif headword, generous height.
.entry {
  transition: background var(--dur) var(--ease);

  &:hover {
    background: var(--row-hover);
  }

  td {
    padding: 14px 16px 14px 0;
    border-bottom: 1px solid var(--rule);
    vertical-align: baseline;
  }
}
.entry__head {
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--ink);
}
.entry__tr {
  font-family: var(--font-serif);
  font-weight: 400;
  color: var(--ink);
}
.entry__cat {
  font-size: var(--text-sm);
  color: var(--muted);
  text-transform: capitalize;
  white-space: nowrap;
}
.entry__actions {
  text-align: right;
  white-space: nowrap;

  .action + .action {
    margin-left: 14px;
  }
  .star {
    margin-right: 14px;
  }
}

// Star toggle — text label with a hollow/filled star mark (never colour-only).
.star {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  color: var(--ink-soft);
  background: none;
  border: none;
  padding: 4px 2px;
  cursor: pointer;
  transition: color var(--dur) var(--ease);

  &::before {
    content: '\2606'; // ☆ hollow star
    margin-right: 5px;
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
  }
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

// --- Mobile: collapse the ledger into stacked dictionary entries (no h-scroll) ---
@media (max-width: 640px) {
  .controls {
    flex-direction: column;
  }
  .field--filter {
    width: 100%;
  }

  .ledger,
  .ledger tbody,
  .ledger tr,
  .ledger td {
    display: block;
    width: 100%;
  }
  .ledger thead {
    display: none; // headers become redundant once each field is labelled inline
  }

  .entry {
    padding: 18px 0;
    border-bottom: 1px solid var(--rule);
    &:hover {
      background: transparent; // no row-hover tint in the stacked layout
    }
    td {
      border: none;
      padding: 2px 0;
    }
  }
  .entry__head {
    font-size: var(--text-xl);
    margin-bottom: 6px;
  }
  // Prefix each translation / category with its label (from the data-label attr).
  .entry__tr[data-label]::before,
  .entry__cat[data-label]::before {
    content: attr(data-label);
    display: inline-block;
    width: 5em;
    color: var(--muted);
    font-family: var(--font-sans);
    font-size: var(--text-xs);
    text-transform: none;
  }
  .entry__cat {
    margin-top: 6px;
  }
  .entry__actions {
    text-align: left;
    margin-top: 10px;
    .action:first-child {
      margin-left: 0;
    }
  }
}
</style>
