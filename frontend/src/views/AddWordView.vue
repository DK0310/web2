<template>
  <section>
    <h1>Add Word</h1>

    <form class="form" @submit.prevent="submit">
      <div class="form__field">
        <label for="english">English</label>
        <input id="english" v-model.trim="form.english" type="text" required />
      </div>
      <div class="form__field">
        <label for="french">French</label>
        <input id="french" v-model.trim="form.french" type="text" required />
      </div>
      <div class="form__field">
        <label for="german">German</label>
        <input id="german" v-model.trim="form.german" type="text" required />
      </div>
      <div class="form__field">
        <label for="category">Category</label>
        <input id="category" v-model.trim="form.category" type="text" placeholder="general" />
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <div class="form__actions">
        <button class="btn" type="submit" :disabled="saving">
          {{ saving ? 'Saving…' : 'Create word' }}
        </button>
        <router-link class="btn btn--secondary" :to="{ name: 'words' }">Cancel</router-link>
      </div>
    </form>
  </section>
</template>

<script>
import api from '../api/words'

export default {
  name: 'AddWordView',
  data() {
    return {
      // Three human languages (english, french, german) + an optional category.
      form: { english: '', french: '', german: '', category: '' },
      saving: false,
      error: '',
    }
  },
  methods: {
    async submit() {
      this.saving = true
      this.error = ''
      try {
        const payload = { ...this.form }
        // Leave category off if blank so the schema default ("general") applies.
        if (!payload.category) delete payload.category
        await api.create(payload)
        // Back to the list once created.
        this.$router.push({ name: 'words' })
      } catch (err) {
        this.error = err.response?.data?.message || 'Could not save the word.'
        this.saving = false
      }
    },
  },
}
</script>
