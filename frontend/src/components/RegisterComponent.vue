<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { registerSchema } from '../validation'

const router = useRouter()
const authStore = useAuthStore()
const toastStore = useToastStore()

interface RegisterForm {
  username: string
  password: string
  confirmPassword: string
}

const form = reactive<RegisterForm>({
  username: '',
  password: '',
  confirmPassword: '',
})

const errors = reactive({
  username: null as string | null,
  password: null as string | null,
  confirmPassword: null as string | null,
})

function applyErrors(
  result: ReturnType<typeof registerSchema.safeParse>,
  onlyField?: keyof RegisterForm,
) {
  if (result.success) return

  const fieldErrors = result.error.flatten().fieldErrors

  if (!onlyField || onlyField === 'username') {
    errors.username = fieldErrors.username?.[0] ?? null
  }
  if (!onlyField || onlyField === 'password') {
    errors.password = fieldErrors.password?.[0] ?? null
  }
  if (!onlyField || onlyField === 'confirmPassword') {
    errors.confirmPassword = fieldErrors.confirmPassword?.[0] ?? null
  }
}

function validateField(field: keyof RegisterForm) {
  const result = registerSchema.safeParse(form)

  if (!result.success) {
    applyErrors(result, field)
  } else {
    errors[field] = null
  }
}

function validateForm(): boolean {
  errors.username = null
  errors.password = null
  errors.confirmPassword = null

  const result = registerSchema.safeParse(form)

  if (!result.success) {
    applyErrors(result)
    toastStore.show('Please fix errors.', 'error')
    return false
  }

  return true
}

async function onSubmit() {
  if (!validateForm()) return

  try {
    await authStore.register(form.username, form.password, form.confirmPassword)

    toastStore.show('Account successfully created. You can now log in.', 'success')
    router.push({ name: 'login' })
  } catch (err: any) {
    if (err.type === 'api') {
      if (err.code === 'DUPLICATE_USERNAME') {
        toastStore.show('This username is already taken.', 'error')
      } else if (err.code === 'INVALID_DATA') {
        toastStore.show('The provided data is not valid.', 'error')
      } else if (err.code === 'LOGGED_IN') {
        toastStore.show('You are already logged in.')
      } else {
        toastStore.show('Registration failed. Please try again.', 'error')
      }
    }
  }
}
</script>

<template>
  <div class="bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-8 w-full max-w-sm">
    <div class="text-center mb-6">
      <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Create Account</h1>
      <p class="text-sm text-gray-500 dark:text-gray-400">Fill the form to register</p>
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
      <div class="mb-5">
        <label for="password" class="block mb-1 text-sm font-medium text-gray-900 dark:text-white">
          Confirm Password
        </label>

        <input
          v-model="form.confirmPassword"
          @input="validateField('confirmPassword')"
          @blur="validateField('confirmPassword')"
          type="password"
          placeholder="Repeat password"
          class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
        />

        <p v-if="errors.confirmPassword" class="text-xs text-red-500 mt-1">
          {{ errors.confirmPassword }}
        </p>
      </div>

      <button
        type="submit"
        class="w-full text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
      >
        Register
      </button>
    </form>

    <p class="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
      Already have an account?

      <RouterLink to="/login" class="font-medium text-blue-700 hover:underline dark:text-blue-400">
        Login
      </RouterLink>
    </p>
  </div>
</template>
