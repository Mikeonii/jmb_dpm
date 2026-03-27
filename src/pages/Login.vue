<template>
  <v-container fluid class="fill-height login-bg">
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="5" lg="4" xl="3">
        <v-card class="pa-6" rounded="xl" elevation="12">
          <v-card-text class="text-center mb-2">
            <h2 class="text-h5 font-weight-bold mb-1">DPM Trading</h2>
            <p class="text-body-2 text-medium-emphasis">JMB Computers</p>
          </v-card-text>

          <v-form ref="formRef" @submit.prevent="handleSubmit" lazy-validation>
            <v-text-field
              v-model="username"
              label="Username"
              prepend-inner-icon="mdi-account"
              :rules="[rules.required]"
              class="mb-2"
            />
            <v-text-field
              v-model="password"
              label="Password"
              prepend-inner-icon="mdi-lock"
              :type="showPassword ? 'text' : 'password'"
              :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append-inner="showPassword = !showPassword"
              :rules="[rules.required]"
              class="mb-2"
            />
            <v-btn
              type="submit"
              color="primary"
              block
              size="large"
              :loading="authStore.loading"
            >
              Sign In
            </v-btn>
          </v-form>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'

const router = useRouter()
const authStore = useAuthStore()
const showSnackbar = inject('snackbar')

const formRef = ref(null)
const username = ref('')
const password = ref('')
const showPassword = ref(false)

const rules = {
  required: (v) => !!v || 'This field is required',
}

async function handleSubmit() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  const result = await authStore.login(username.value, password.value)
  if (result.success) {
    showSnackbar('Login successful', 'success')
    router.push('/')
  } else {
    showSnackbar(result.message, 'error')
  }
}
</script>

<style scoped>
.login-bg {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}
</style>
