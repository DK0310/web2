<template>
  <section class="auth">
    <h1>Log in</h1>
    <form class="form" @submit.prevent="submit">
      <div class="form__field">
        <label for="username">Username</label>
        <input
          id="username"
          v-model.trim="form.username"
          type="text"
          autocomplete="username"
          required
        />
      </div>
      <div class="form__field">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="form.password"
          type="password"
          autocomplete="current-password"
          required
        />
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <div class="form__actions">
        <button class="btn" type="submit" :disabled="saving">
          {{ saving ? 'Signing in…' : 'Log in' }}
        </button>
      </div>
    </form>

    <p class="auth__alt">
      New here? <router-link :to="{ name: 'register' }">Create an account</router-link>
    </p>
  </section>
</template>

<script>
import authApi from '../api/auth'
import { auth } from '../stores/auth'

export default {
  name: 'LoginView',
  data() {
    return {
      form: { username: '', password: '' },
      saving: false,
      error: '',
    }
  },
  methods: {
    async submit() {
      this.saving = true
      this.error = ''
      try {
        const { token, user } = await authApi.login(this.form)
        auth.setAuth(token, user)
        // Go back to where the user was heading (guard adds ?redirect=), else the word list.
        this.$router.push(this.$route.query.redirect || { name: 'words' })
      } catch (err) {
        this.error = err.response?.data?.message || 'Could not log in.'
        this.saving = false
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.auth {
  max-width: 420px;
}
.auth__alt {
  margin-top: 22px;
  color: var(--ink-soft);
  font-size: var(--text-sm);
}
</style>
