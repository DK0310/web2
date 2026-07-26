<template>
  <section>
    <header class="head">
      <div>
        <h1>Words</h1>
        <p class="head__meta">{{ words.length }} {{ words.length === 1 ? 'entry' : 'entries' }}</p>
      </div>
      <router-link class="btn" :to="{ name: 'word-add' }">Add a word</router-link>
    </header>

    <!-- Search, category and favourites. All three can be used at once. -->
    <div class="controls">
      <input
        v-model="search"
        @input="onSearchInput"
        type="search"
        class="field field--search"
        placeholder="Search in English, French or Japanese…"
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

    <!--
      Three things can happen before there is a table to show: still loading, the
      request failed, or there is simply nothing there. v-if / v-else-if picks one.
    -->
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
            <td class="entry__tr" data-label="Japanese">{{ word.japanese }}</td>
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
      category: '', // an empty string means every category
      favoritesOnly: false, // only show starred words
      categories: [], // what goes in the dropdown
      searchTimer: null, // used to hold back the search while typing, see below
      // Which column is sorted, and which way round. 1 is A to Z, -1 is Z to A.
      sortKey: '',
      sortDir: 1,
      // The sortable columns. key is the field on the word, label is the heading.
      columns: [
        { key: 'english', label: 'English' },
        { key: 'french', label: 'French' },
        { key: 'japanese', label: 'Japanese' },
        { key: 'category', label: 'Category' },
      ],
    }
  },
  computed: {
    isFiltered() {
      return Boolean(this.search || this.category || this.favoritesOnly)
    },
    // Sorting happens here in the browser rather than on the server, because the
    // words are already loaded and this way it is instant with no extra request.
    // It sorts a copy, since sort() would otherwise reorder the original array.
    sortedWords() {
      if (!this.sortKey) return this.words
      return [...this.words].sort((a, b) => {
        const av = (a[this.sortKey] || '').toString().toLowerCase()
        const bv = (b[this.sortKey] || '').toString().toLowerCase()
        return av.localeCompare(bv) * this.sortDir
      })
    },
  },
  // Fetch the words and the category list as soon as the page appears.
  mounted() {
    this.fetchCategories()
    this.fetchWords()
  },
  methods: {
    async fetchWords() {
      this.loading = true
      this.error = ''
      try {
        // Only the filters that are actually set get added to the URL. The
        // filtering itself is done by MongoDB, not by the browser, so a long word
        // list does not have to be downloaded just to hide most of it.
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
    // The dropdown is built from the stats endpoint, which already knows every
    // category the user has. That avoids a second list of categories going stale.
    async fetchCategories() {
      try {
        const stats = await api.stats()
        this.categories = stats.byCategory.map((c) => c._id).filter(Boolean).sort()
      } catch (err) {
        // Not worth an error message. The dropdown just says "All categories"
        // and the rest of the page still works.
        this.categories = []
      }
    },
    // Without this, every single letter typed would fire off a request. The timer
    // is reset on each keystroke, so it only searches once typing stops for 300ms.
    onSearchInput() {
      clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => this.fetchWords(), 300)
    },
    toggleFavoritesOnly() {
      this.favoritesOnly = !this.favoritesOnly
      this.fetchWords()
    },
    // Stars or unstars a word and saves it straight away.
    async toggleStar(word) {
      const next = !word.favorite
      try {
        await api.toggleFavorite(word._id, next)
        // Only change it on screen after the server has agreed, so the star can
        // never show something that was not actually saved.
        word.favorite = next
        // If the list is showing favourites only, a word that was just unstarred
        // does not belong in it any more.
        if (this.favoritesOnly && !next) {
          this.words = this.words.filter((w) => w._id !== word._id)
        }
      } catch (err) {
        alert('Could not update favorite. Please try again.')
      }
    },
    // Clicking the same heading again reverses the order. Clicking a different one
    // starts from A to Z.
    sortBy(key) {
      if (this.sortKey === key) {
        this.sortDir *= -1
      } else {
        this.sortKey = key
        this.sortDir = 1
      }
    },
    // Tells screen readers how the table is sorted, since the little arrow is
    // only visible to people who can see it.
    ariaSort(key) {
      if (this.sortKey !== key) return 'none'
      return this.sortDir === 1 ? 'ascending' : 'descending'
    },
    async remove(word) {
      // Deleting cannot be undone, so ask first.
      if (!confirm(`Delete "${word.english}"?`)) return
      try {
        await api.remove(word._id)
        // Take it out of the local array instead of fetching the whole list again.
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

// --- The table of words ---
// Lets the table scroll sideways on a narrow screen rather than pushing the
// whole page out of shape.
.ledger-wrap {
  overflow-x: auto;
}
.ledger {
  width: 100%;
  border-collapse: collapse;
}

// Column headings. They can be clicked or tabbed to, so they need a focus style.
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
// The sort arrow. It is a CSS triangle made out of borders, so no image is needed.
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

// One row per word, separated by a thin line rather than a full grid.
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

// The star button. It changes the word as well as the colour, so it still makes
// sense to anyone who cannot tell the two colours apart.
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
    content: '\2606'; // an empty star
    margin-right: 5px;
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
  }
}

// Hides text from the screen but leaves it for screen readers.
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

// On a phone a five column table is unreadable, so each row is turned into a
// stacked block instead, with the field names written in front of the values.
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
    display: none; // not needed once every value has its own label
  }

  .entry {
    padding: 18px 0;
    border-bottom: 1px solid var(--rule);
    &:hover {
      background: transparent; // there is no hovering on a touchscreen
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
  // Puts the label in front of each value, taken from the data-label attribute
  // on the cell in the template.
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
