<template>
  <section class="home">
    <h1 class="home__title">Learn words in three languages.</h1>
    <p class="home__lead">
      A small trilingual trainer for English, French and Japanese. Keep your words in one
      place, review them, and test yourself.
    </p>
    <!--
      The buttons depend on whether you are signed in. Before, they always pointed
      at the word list, which just bounced a signed out visitor to the login page.
    -->
    <div class="home__actions">
      <template v-if="auth.isAuthenticated">
        <router-link class="btn" :to="{ name: 'words' }">Browse words</router-link>
        <router-link class="btn btn--secondary" :to="{ name: 'word-add' }">Add a word</router-link>
      </template>
      <template v-else>
        <router-link class="btn" :to="{ name: 'login' }">Log in</router-link>
        <router-link class="btn btn--secondary" :to="{ name: 'register' }">
          Create an account
        </router-link>
      </template>
    </div>

    <!-- An example of what one entry looks like in the app. -->
    <dl class="entry-card">
      <dt class="entry-card__word">hello</dt>
      <dd class="entry-card__line"><span class="entry-card__lang">fr</span>bonjour</dd>
      <dd class="entry-card__line"><span class="entry-card__lang">ja</span>konnichiwa</dd>
    </dl>
  </section>
</template>

<script>
import { auth } from '../stores/auth'

// The landing page. It explains what the app is and gives a way in. It is the one
// page that works whether or not you are logged in.
export default {
  name: 'HomeView',
  data() {
    return { auth } // the store, so the template can check if anyone is signed in
  },
}
</script>

<style lang="scss" scoped>
.home {
  max-width: 640px;
}
.home__title {
  font-size: var(--text-3xl);
  margin-bottom: 0.3em;
}
.home__lead {
  color: var(--ink-soft);
  font-size: var(--text-lg);
  margin-bottom: 28px;
}
.home__actions {
  display: flex;
  gap: 12px;
  margin-bottom: 56px;
}

// The example entry. A line above it instead of a border all the way round.
.entry-card {
  margin: 0;
  padding-top: 22px;
  border-top: 2px solid var(--rule-strong);
  max-width: 300px;
}
.entry-card__word {
  font-family: var(--font-serif);
  font-size: var(--text-2xl);
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 8px;
}
.entry-card__line {
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  color: var(--ink);
  margin: 0 0 4px;
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.entry-card__lang {
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  color: var(--muted);
  width: 1.8em;
  flex: none;
}
</style>
