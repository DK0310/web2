<template>
  <section>
    <h1>Edit Word</h1>

    <p v-if="loading" class="muted">Loading…</p>
    <p v-else-if="loadError" class="error">{{ loadError }}</p>

    <form v-else class="form" @submit.prevent="submit">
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
          {{ saving ? 'Saving…' : 'Save changes' }}
        </button>
        <router-link class="btn btn--secondary" :to="{ name: 'words' }">Cancel</router-link>
      </div>
    </form>
  </section>
</template>

<script>
import api from '../api/words'

export default {
  name: 'EditWordView',
  // The :id from the URL is passed in as a prop (router has props: true).
  props: {
    id: { type: String, required: true },
  },
  data() {
    return {
      form: { english: '', french: '', german: '', category: '' },
      loading: true,
      loadError: '',
      saving: false,
      error: '',
    }
  },
  // Load the existing word and pre-fill the form.
  mounted() {
    this.fetchWord()
  },
  methods: {
    async fetchWord() {
      try {
        const w = await api.get(this.id)
        this.form = {
          english: w.english,
          french: w.french,
          german: w.german,
          category: w.category,
        }
      } catch (err) {
        this.loadError = 'Word not found.'
      } finally {
        this.loading = false
      }
    },
    async submit() {
      this.saving = true
      this.error = ''
      try {
        const payload = { ...this.form }
        if (!payload.category) delete payload.category
        await api.update(this.id, payload)
        this.$router.push({ name: 'words' })
      } catch (err) {
        this.error = err.response?.data?.message || 'Could not update the word.'
        this.saving = false
      }
    },
  },
}
</script>
