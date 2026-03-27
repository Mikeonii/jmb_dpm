<template>
  <v-layout>
    <v-navigation-drawer
      v-model="drawer"
      :rail="rail"
      permanent
      color="surface"
    >
      <div class="d-flex align-center justify-center pa-4" style="height: 64px; border-bottom: 1px solid rgba(255,255,255,0.08)">
        <span class="text-h6 font-weight-bold" v-if="!rail">DPM Trading</span>
        <span class="text-body-1 font-weight-bold" v-else>DPM</span>
      </div>

      <v-list density="compact" nav>
        <v-list-item
          v-for="item in menuItems"
          :key="item.path"
          :prepend-icon="item.icon"
          :title="item.title"
          :to="item.path"
          :active="isActive(item)"
          color="primary"
          rounded="lg"
        />
      </v-list>
    </v-navigation-drawer>

    <v-app-bar flat color="surface" density="comfortable">
      <v-btn
        icon
        variant="text"
        @click="rail = !rail"
      >
        <v-icon>{{ rail ? 'mdi-menu-open' : 'mdi-menu' }}</v-icon>
      </v-btn>

      <v-spacer />

      <v-menu location="bottom end">
        <template #activator="{ props }">
          <v-btn v-bind="props" variant="text" class="text-none">
            <v-avatar size="32" color="primary" class="mr-2">
              <v-icon size="18">mdi-account</v-icon>
            </v-avatar>
            <span>{{ authStore.user?.name || authStore.user?.email || 'User' }}</span>
            <v-icon end size="18">mdi-chevron-down</v-icon>
          </v-btn>
        </template>
        <v-list density="compact">
          <v-list-item
            prepend-icon="mdi-logout"
            title="Logout"
            @click="handleLogout"
          />
        </v-list>
      </v-menu>
    </v-app-bar>

    <v-main>
      <v-container fluid class="pa-6">
        <router-view />
      </v-container>
    </v-main>
  </v-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const drawer = ref(true)
const rail = ref(false)

const menuItems = [
  { path: '/', icon: 'mdi-view-dashboard', title: 'Dashboard' },
  { path: '/overview', icon: 'mdi-chart-box', title: 'Overview' },
  { path: '/batches', icon: 'mdi-package-variant-closed', title: 'Batches' },
  { path: '/items', icon: 'mdi-table', title: 'Items Table' },
  { path: '/ccpb', icon: 'mdi-currency-usd', title: 'CCPB' },
  { path: '/freight', icon: 'mdi-truck', title: 'Freight' },
  { path: '/ledger', icon: 'mdi-book-open-variant', title: 'Cash Ledger' },
]

function isActive(item) {
  if (item.path === '/') return route.path === '/'
  return route.path.startsWith(item.path)
}

async function handleLogout() {
  await authStore.logout()
  router.push('/login')
}
</script>
