import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import WordListView from '../views/WordListView.vue'
import AddWordView from '../views/AddWordView.vue'
import EditWordView from '../views/EditWordView.vue'
import TestView from '../views/TestView.vue'
import FlashcardView from '../views/FlashcardView.vue'
import StatsView from '../views/StatsView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import { auth } from '../stores/auth'

// Every route has a name, so links can be written as :to="{ name: 'words' }"
// instead of hard coding the URL. If a path ever changes, the links still work.
// The meta object is extra information for the guard at the bottom of the file:
//   requiresAuth - you have to be logged in
//   guestOnly    - only for logged out visitors, like the login page
const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
  { path: '/register', name: 'register', component: RegisterView, meta: { guestOnly: true } },
  { path: '/words', name: 'words', component: WordListView, meta: { requiresAuth: true } },
  { path: '/words/add', name: 'word-add', component: AddWordView, meta: { requiresAuth: true } },
  {
    // The :id part is the word being edited. props: true passes it to the
    // component as a normal prop rather than making it read $route itself.
    path: '/words/:id/edit',
    name: 'word-edit',
    component: EditWordView,
    props: true,
    meta: { requiresAuth: true },
  },
  { path: '/test', name: 'test', component: TestView, meta: { requiresAuth: true } },
  {
    path: '/flashcards',
    name: 'flashcards',
    component: FlashcardView,
    meta: { requiresAuth: true },
  },
  { path: '/stats', name: 'stats', component: StatsView, meta: { requiresAuth: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// This runs before every page change. Logged out users are sent to the login page,
// and the address they wanted is remembered in the URL so login can send them back
// there afterwards. Logged in users have no reason to see login or register.
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'words' }
  }
  return true
})

export default router
