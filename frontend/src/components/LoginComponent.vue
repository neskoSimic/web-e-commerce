<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { loginSchema } from '../validation'

const authStore = useAuthStore()
const router = useRouter()
const toastStore = useToastStore()

interface LoginForm {
  username: string
  password: string
}

const form = reactive<LoginForm>({
  username: '',
  password: '',
})

const errors = reactive({
  username: null as string | null,
  password: null as string | null,
})

function validateField(field: 'username' | 'password') {
  const fieldSchema = loginSchema.shape[field]
  const result = fieldSchema.safeParse(form[field])

  if (!result.success) {
    const firstIssue = result.error.issues[0]
    errors[field] = firstIssue ? firstIssue.message : 'Invalid value'
  } else {
    errors[field] = null
  }
}

function validateForm(): boolean {
  errors.username = null
  errors.password = null

  const result = loginSchema.safeParse(form)

  if (!result.success) {
    const issues = result.error.flatten().fieldErrors

    errors.username = issues.username?.[0] ?? null
    errors.password = issues.password?.[0] ?? null

    toastStore.show('Please fix errors in the form.', 'error')
    return false
  }

  return true
}

async function onSubmit() {
  if (!validateForm()) return

  try {
    await authStore.login(form.username, form.password)
    toastStore.show('Successfull logged in.', 'success')
    router.push({ name: 'my-profile' })
  } catch (err: any) {
    if (err.type === 'api') {
      if (err.code === 'INCORRECT_CREDENTIALS') {
        toastStore.show('Incorrect username or password.', 'error')
      } else if (err.code === 'INVALID_DATA') {
        toastStore.show('Invalid login data.', 'error')
      } else if (err.code === 'LOGGED_IN') {
        toastStore.show('Already logged in.', 'info')
      }
    } else {
      toastStore.show('An unexpected error occurred. Please try again.', 'error')
    }
  }
}
</script>

<template>
  <div class="bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-8 w-full max-w-sm">
    <div class="text-center mb-6">
      <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Welcome Back</h1>
      <p class="text-sm text-gray-500 dark:text-gray-400">Please sign in to continue</p>
    </div>

    <form @submit.prevent="onSubmit">
      <div class="mb-5">
        <label for="username" class="block mb-1 text-sm font-medium text-gray-900 dark:text-white">
          Username
        </label>

        <input
          v-model="form.username"
          @input="validateField('username')"
          @blur="validateField('username')"
          type="text"
          id="username"
          placeholder="Enter your username"
          class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
        />

        <p v-if="errors.username" class="text-xs text-red-500 mt-1">
          {{ errors.username }}
        </p>
      </div>

      <div class="mb-5">
        <label for="password" class="block mb-1 text-sm font-medium text-gray-900 dark:text-white">
          Password
        </label>

        <input
          v-model="form.password"
          @input="validateField('password')"
          @blur="validateField('password')"
          type="password"
          id="password"
          placeholder="Enter your password"
          class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
        />

        <p v-if="errors.password" class="text-xs text-red-500 mt-1">
          {{ errors.password }}
        </p>
      </div>

      <button
        type="submit"
        class="w-full text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
      >
        Login
      </button>
    </form>

    <p class="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
      Don’t have an account?

      <RouterLink
        to="/register"
        class="font-medium text-blue-700 hover:underline dark:text-blue-400"
      >
        Sign up
      </RouterLink>
    </p>
  </div>
</template>
