import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/Login.vue'),
  },
  {
    path: '/',
    component: () => import('../components/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('../pages/Dashboard.vue'),
      },
      {
        path: 'overview',
        name: 'Overview',
        component: () => import('../pages/Overview.vue'),
      },
      {
        path: 'batches',
        name: 'Batches',
        component: () => import('../pages/Batches.vue'),
      },
      {
        path: 'batches/:id',
        name: 'BatchDetail',
        component: () => import('../pages/BatchDetail.vue'),
      },
      {
        path: 'items',
        name: 'ItemsTable',
        component: () => import('../pages/ItemsTable.vue'),
      },
      {
        path: 'ccpb',
        name: 'CCPB',
        component: () => import('../pages/CCPB.vue'),
      },
      {
        path: 'freight',
        name: 'Freight',
        component: () => import('../pages/Freight.vue'),
      },
      {
        path: 'ledger',
        name: 'CashLedger',
        component: () => import('../pages/Journal.vue'),
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('dpm_token')
  if (to.matched.some((r) => r.meta.requiresAuth) && !token) {
    return next({ name: 'Login' })
  }
  if (to.name === 'Login' && token) {
    return next({ name: 'Dashboard' })
  }
  next()
})

export default router
