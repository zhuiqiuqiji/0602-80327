import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/views/HomePage.vue'
import GamePage from '@/views/GamePage.vue'
import CareerPage from '@/views/CareerPage.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
  },
  {
    path: '/game',
    name: 'game',
    component: GamePage,
  },
  {
    path: '/career',
    name: 'career',
    component: CareerPage,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
