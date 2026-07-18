<template>
  <div>
    <!-- Masthead: serif wordmark + quiet nav, shown on every page -->
    <header class="masthead">
      <div class="masthead__inner">
        <router-link :to="{ name: 'home' }" class="masthead__brand">Vocabulary</router-link>
        <nav class="masthead__nav">
          <template v-if="auth.isAuthenticated">
            <router-link :to="{ name: 'words' }">Words</router-link>
            <router-link :to="{ name: 'word-add' }">Add</router-link>
            <router-link :to="{ name: 'test' }">Test</router-link>
            <router-link :to="{ name: 'flashcards' }">Flashcards</router-link>
            <router-link :to="{ name: 'stats' }">Stats</router-link>
            <span class="masthead__user">{{ auth.user.username }}</span>
            <button class="masthead__logout" @click="logout">Log out</button>
          </template>
          <template v-else>
            <router-link :to="{ name: 'login' }">Log in</router-link>
            <router-link :to="{ name: 'register' }">Register</router-link>
          </template>

          <!-- Light/dark theme toggle — a quiet nav action (no icon/emoji) -->
          <button
            type="button"
            class="masthead__theme"
            :aria-label="'Switch to ' + (theme.isDark ? 'light' : 'dark') + ' theme'"
            @click="theme.toggle()"
          >
            {{ theme.isDark ? 'Light' : 'Dark' }}
          </button>
        </nav>
      </div>
    </header>

    <!-- The current routed page renders here -->
    <main class="container">
      <router-view />
    </main>
  </div>
</template>

<script>
import { auth } from './stores/auth'
import { theme } from './stores/theme'

// App shell: the persistent masthead (auth-aware) + <router-view> for the active page.
export default {
  name: 'App',
  data() {
    return { auth, theme } // reactive stores — drive nav links + the light/dark toggle
  },
  methods: {
    logout() {
      auth.logout()
      this.$router.push({ name: 'login' })
    },
  },
}
</script>

<style lang="scss" scoped>
.masthead {
  border-bottom: 1px solid var(--rule);
  background: var(--paper);

  &__inner {
    max-width: 860px;
    margin: 0 auto;
    padding: 20px 28px;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 24px;
  }

  &__brand {
    font-family: var(--font-serif);
    font-size: var(--text-xl);
    font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--ink);
    text-decoration: none;
  }

  &__nav {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap; // wrap onto a second line rather than overflow the viewport
    gap: 12px 22px;

    a {
      font-family: var(--font-sans);
      font-size: var(--text-sm);
      color: var(--ink-soft);
      text-decoration: none;
      padding-bottom: 3px;
      border-bottom: 2px solid transparent;
      transition: color var(--dur) var(--ease), border-color var(--dur) var(--ease);

      &:hover {
        color: var(--ink);
      }
      // Vue Router marks the active route's link (exact, so /words/add doesn't
      // also light up "Words").
      &.router-link-exact-active {
        color: var(--accent);
        border-bottom-color: var(--accent);
      }
    }
  }

  // Current username — a quiet label, set off from the nav links by a hairline.
  &__user {
    font-family: var(--font-sans);
    font-size: var(--text-sm);
    color: var(--muted);
    padding-left: 22px;
    border-left: 1px solid var(--rule);
  }

  // Theme toggle — same quiet treatment as the other nav actions.
  &__theme {
    font-family: var(--font-sans);
    font-size: var(--text-sm);
    color: var(--ink-soft);
    background: none;
    border: none;
    padding: 0 0 3px;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: color var(--dur) var(--ease);

    &:hover {
      color: var(--accent);
    }
    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
  }

  // Logout reads as a nav action, not a loud button.
  &__logout {
    font-family: var(--font-sans);
    font-size: var(--text-sm);
    color: var(--ink-soft);
    background: none;
    border: none;
    padding: 0 0 3px;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: color var(--dur) var(--ease);

    &:hover {
      color: var(--accent);
    }
    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
  }
}
</style>
