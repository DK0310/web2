<template>
  <!--
    The word form, used by both the Add page and the Edit page so the fields are
    only written once. This component just draws the form. It does not talk to the
    API at all: the values come in through the initial prop, and when the form is
    submitted it sends them back up to the page, which does the saving.
  -->
  <form class="form" @submit.prevent="onSubmit">
    <div class="form__field">
      <label for="english">English</label>
      <input id="english" v-model.trim="form.english" type="text" required />
    </div>
    <div class="form__field">
      <label for="french">French</label>
      <input id="french" v-model.trim="form.french" type="text" required />
    </div>
    <div class="form__field">
      <label for="japanese">Japanese <span class="form__hint">(romaji)</span></label>
      <input
        id="japanese"
        v-model.trim="form.japanese"
        type="text"
        placeholder="konnichiwa"
        required
      />
    </div>
    <div class="form__field">
      <label for="category">Category</label>
      <input id="category" v-model.trim="form.category" type="text" placeholder="general" />
    </div>

    <p v-if="error" class="error">{{ error }}</p>

    <div class="form__actions">
      <button class="btn" type="submit" :disabled="saving">
        {{ saving ? 'Saving…' : submitLabel }}
      </button>
      <router-link class="btn btn--secondary" :to="{ name: 'words' }">Cancel</router-link>
    </div>
  </form>
</template>

<script>
export default {
  name: 'WordForm',
  // This has to be declared. Without it Vue does not know "submit" is our own
  // event, so as well as sending ours it also attaches the parent's handler to
  // the <form> tag as a normal HTML submit listener. The page then saved twice:
  // once with the real values, and once with the browser's event object, which
  // the API rejected with a 400.
  emits: ['submit'],
  props: {
    // What to put in the boxes to start with. Edit sends the word it loaded,
    // Add just leaves them empty.
    initial: {
      type: Object,
      default: () => ({ english: '', french: '', japanese: '', category: '' }),
    },
    // True while the page is saving, which greys out the button so it cannot be
    // clicked twice.
    saving: { type: Boolean, default: false },
    // Any error message the page got back from the API.
    error: { type: String, default: '' },
    // The button says "Create word" on one page and "Save changes" on the other.
    submitLabel: { type: String, default: 'Save' },
  },
  data() {
    return {
      // The form edits its own copy. Props are not supposed to be changed by the
      // component that receives them, so the typing goes in here instead.
      form: { english: '', french: '', japanese: '', category: '' },
    }
  },
  watch: {
    // The edit page loads its word from the API, so initial is still empty when
    // this component first appears. Watching it means the boxes get filled in as
    // soon as the word arrives. immediate: true makes it run the first time too.
    initial: {
      immediate: true,
      handler(values) {
        this.form = { english: '', french: '', japanese: '', category: '', ...values }
      },
    },
  },
  methods: {
    onSubmit() {
      // Send a copy of the values up to the page, which does the actual saving.
      this.$emit('submit', { ...this.form })
    },
  },
}
</script>
