<template>
  <section>
    <h1>Edit Word</h1>

    <p v-if="loading" class="muted">Loading…</p>
    <p v-else-if="loadError" class="error">{{ loadError }}</p>

    <WordForm
      v-else
      :initial="word"
      :saving="saving"
      :error="error"
      submit-label="Save changes"
      @submit="submit"
    />
  </section>
</template>

<script>
import api from '../api/words'
import WordForm from '../components/WordForm.vue'

export default {
  name: 'EditWordView',
  components: { WordForm },
  // The id comes from the URL. The router is set to props: true, so it arrives
  // here as an ordinary prop.
  props: {
    id: { type: String, required: true },
  },
  data() {
    return {
      // Starts empty and is replaced once the word has been fetched. WordForm
      // watches it and fills the boxes in when it changes.
      word: { english: '', french: '', japanese: '', category: '' },
      loading: true,
      loadError: '',
      saving: false,
      error: '',
    }
  },
  // mounted runs once the page is on screen, which is when the word is fetched.
  mounted() {
    this.fetchWord()
  },
  methods: {
    async fetchWord() {
      try {
        const w = await api.get(this.id)
        this.word = {
          english: w.english,
          french: w.french,
          japanese: w.japanese,
          category: w.category,
        }
      } catch (err) {
        // Either the id is wrong or the word belongs to somebody else. The API
        // returns 404 in both cases, so there is one message for both.
        this.loadError = 'Word not found.'
      } finally {
        // finally runs whether it worked or not, so the spinner always stops.
        this.loading = false
      }
    },
    // Runs when WordForm sends its values up, the same as on the Add page.
    async submit(form) {
      this.saving = true
      this.error = ''
      try {
        const payload = { ...form }
        if (!payload.category) delete payload.category // fall back to the default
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
