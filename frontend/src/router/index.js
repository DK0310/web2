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

// Named routes — referenced by name in <router-link :to="{ name: '...' }">.
// `requiresAuth` marks pages that need a logged-in user; `guestOnly` marks the
// login/register pages (a signed-in user is bounced away from them).
const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
  { path: '/register', name: 'register', component: RegisterView, meta: { guestOnly: true } },
  { path: '/words', name: 'words', component: WordListView, meta: { requiresAuth: true } },
  { path: '/words/add', name: 'word-add', component: AddWordView, meta: { requiresAuth: true } },
  {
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

// Global guard: gate protected pages, and keep signed-in users off login/register.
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
