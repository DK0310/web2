<template>
  <section>
    <h1>Add Word</h1>

    <WordForm :saving="saving" :error="error" submit-label="Create word" @submit="submit" />
  </section>
</template>

<script>
import api from '../api/words'
import WordForm from '../components/WordForm.vue'

export default {
  name: 'AddWordView',
  components: { WordForm },
  data() {
    return {
      saving: false,
      error: '',
    }
  },
  methods: {
    // Runs when WordForm sends its values up. This page does the saving.
    async submit(form) {
      this.saving = true
      this.error = ''
      try {
        const payload = { ...form }
        // If the category was left blank, do not send it at all. The model then
        // fills in its default of "general" instead of saving an empty string.
        if (!payload.category) delete payload.category
        await api.create(payload)
        this.$router.push({ name: 'words' }) // go and look at the new word
      } catch (err) {
        // Show the server's own message if there is one, e.g. "French is required."
        this.error = err.response?.data?.message || 'Could not save the word.'
        this.saving = false // let them fix it and try again
      }
    },
  },
}
</script>
