<template>
  <section class="auth">
    <h1>Create an account</h1>
    <form class="form" @submit.prevent="submit">
      <div class="form__field">
        <label for="username">Username</label>
        <input
          id="username"
          v-model.trim="form.username"
          type="text"
          autocomplete="username"
          required
          minlength="3"
        />
      </div>
      <div class="form__field">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          required
          minlength="6"
        />
        <p class="auth__hint">At least 6 characters.</p>
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <div class="form__actions">
        <button class="btn" type="submit" :disabled="saving">
          {{ saving ? 'Creating…' : 'Create account' }}
        </button>
      </div>
    </form>

    <p class="auth__alt">
      Already have an account? <router-link :to="{ name: 'login' }">Log in</router-link>
    </p>
  </section>
</template>

<script>
import authApi from '../api/auth'
import { auth } from '../stores/auth'

export default {
  name: 'RegisterView',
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
        const { token, user } = await authApi.register(this.form)
        auth.setAuth(token, user)
        this.$router.push({ name: 'words' })
      } catch (err) {
        this.error = err.response?.data?.message || 'Could not create the account.'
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
.auth__hint {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: var(--text-sm);
}
.auth__alt {
  margin-top: 22px;
  color: var(--ink-soft);
  font-size: var(--text-sm);
}
</style>
