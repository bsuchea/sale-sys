import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      redirect: { name: 'home' },
    },
    {
      path: '/categories',
      name: 'categories',
      component: () => import('../views/CategoriesView.vue'),
      meta: { title: 'Categories' },
    },
    {
      path: '/products',
      name: 'products',
      component: () => import('../views/ProductsView.vue'),
      meta: { title: 'Products' },
    },
    {
      path: '/products/new',
      name: 'product-create',
      component: () => import('../views/ProductFormView.vue'),
      meta: { title: 'Add product' },
    },
    {
      path: '/products/:id/edit',
      name: 'product-edit',
      component: () => import('../views/ProductFormView.vue'),
      props: true,
      meta: { title: 'Edit product' },
    },
    {
      path: '/reports',
      name: 'reports',
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/other-data',
      name: 'other-data',
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/finance',
      name: 'finance',
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
  ],
})

export default router


