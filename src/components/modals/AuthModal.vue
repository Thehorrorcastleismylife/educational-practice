<script setup>
import { computed, reactive, ref, watch } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { useShopStore } from '@/composables/useShopStore'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  initialMode: {
    type: String,
    default: 'login',
  },
})

const emit = defineEmits(['close', 'submit'])

const { authorize } = useShopStore()

const mode = ref('login')
const isSubmitting = ref(false)
const generalError = ref('')

const form = reactive({
  name: '',
  email: '',
  phone: '',
  password: '',
})

const errors = reactive({
  name: '',
  email: '',
  phone: '',
  password: '',
})

const modalTitle = computed(() =>
  mode.value === 'register' ? 'Регистрация' : 'Вход в личный кабинет',
)

const modalDescription = computed(() =>
  mode.value === 'register'
    ? 'Создайте аккаунт, чтобы оформлять заказы и следить за доставкой.'
    : 'Введите e-mail и пароль, чтобы перейти в личный кабинет.',
)

const submitLabel = computed(() => {
  if (isSubmitting.value) {
    return mode.value === 'register' ? 'Регистрируем…' : 'Входим…'
  }
  return mode.value === 'register' ? 'Зарегистрироваться' : 'Войти'
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      mode.value = props.initialMode === 'register' ? 'register' : 'login'
      resetForm()
    }
  },
)

function resetForm() {
  form.name = ''
  form.email = ''
  form.phone = ''
  form.password = ''
  clearErrors()
}

function clearErrors() {
  errors.name = ''
  errors.email = ''
  errors.phone = ''
  errors.password = ''
  generalError.value = ''
}

function switchMode(nextMode) {
  if (isSubmitting.value || mode.value === nextMode) return

  mode.value = nextMode
  clearErrors()
}

function validate() {
  clearErrors()
  let isValid = true

  if (mode.value === 'register' && !form.name.trim()) {
    errors.name = 'Укажите имя'
    isValid = false
  }

  const email = form.email.trim()
  if (!email) {
    errors.email = 'Укажите e-mail'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Введите e-mail в формате name@example.com'
    isValid = false
  }

  if (mode.value === 'register') {
    const digits = form.phone.replace(/\D/g, '')
    if (!form.phone.trim()) {
      errors.phone = 'Укажите номер телефона'
      isValid = false
    } else if (digits.length < 10) {
      errors.phone = 'Введите номер телефона полностью'
      isValid = false
    }
  }

  if (!form.password) {
    errors.password = 'Введите пароль'
    isValid = false
  } else if (mode.value === 'register' && form.password.length < 6) {
    errors.password = 'Пароль должен содержать не менее 6 символов'
    isValid = false
  }

  return isValid
}

function handleClose() {
  if (!isSubmitting.value) {
    emit('close')
  }
}

async function handleSubmit() {
  if (isSubmitting.value || !validate()) return

  isSubmitting.value = true
  try {
    const user = await authorize({
      mode: mode.value,
      email: form.email.trim(),
      password: form.password,
    })
    emit('submit', user)
  } catch {
    generalError.value = 'Не удалось выполнить запрос. Попробуйте ещё раз.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <BaseModal
    :open="open"
    :title="modalTitle"
    :description="modalDescription"
    @close="handleClose"
  >
    <div class="auth-tabs" role="tablist" aria-label="Способ входа">
      <button
        type="button"
        class="auth-tabs__button"
        :class="{ 'auth-tabs__button--active': mode === 'login' }"
        role="tab"
        :aria-selected="mode === 'login'"
        @click="switchMode('login')"
      >
        Вход
      </button>
      <button
        type="button"
        class="auth-tabs__button"
        :class="{ 'auth-tabs__button--active': mode === 'register' }"
        role="tab"
        :aria-selected="mode === 'register'"
        @click="switchMode('register')"
      >
        Регистрация
      </button>
    </div>

    <form class="modal-form auth-form" novalidate @submit.prevent="handleSubmit">
      <p v-if="generalError" class="auth-form__error" role="alert">{{ generalError }}</p>

      <label v-if="mode === 'register'" class="form-field">
        <span class="form-field__label">Имя</span>
        <span class="form-field__control">
          <svg class="form-field__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="8" r="3.6" stroke="currentColor" stroke-width="1.9" />
            <path d="M5 20c.8-3.4 3.6-5.2 7-5.2s6.2 1.8 7 5.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
          </svg>
          <input
            v-model="form.name"
            class="form-field__input"
            :class="{ 'form-field__input--error': errors.name }"
            type="text"
            name="name"
            placeholder="Как вас зовут"
            autocomplete="name"
            data-autofocus
            :disabled="isSubmitting"
          />
        </span>
        <span v-if="errors.name" class="form-field__error">{{ errors.name }}</span>
      </label>

      <label class="form-field">
        <span class="form-field__label">E-mail</span>
        <span class="form-field__control">
          <svg class="form-field__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3.5" y="5.5" width="17" height="13" rx="3" stroke="currentColor" stroke-width="1.9" />
            <path d="m5 8 7 4.8L19 8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <input
            v-model="form.email"
            class="form-field__input"
            :class="{ 'form-field__input--error': errors.email }"
            type="email"
            name="email"
            placeholder="name@example.com"
            autocomplete="email"
            :data-autofocus="mode === 'login' ? '' : undefined"
            :disabled="isSubmitting"
          />
        </span>
        <span v-if="errors.email" class="form-field__error">{{ errors.email }}</span>
      </label>

      <label v-if="mode === 'register'" class="form-field">
        <span class="form-field__label">Номер телефона</span>
        <span class="form-field__control">
          <svg class="form-field__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M7.1 3.8 9 3.2c.5-.2 1.1.1 1.3.6l1.2 3c.2.5 0 1-.4 1.3L9.6 9.2a13.7 13.7 0 0 0 5.2 5.2l1.1-1.5c.3-.4.8-.6 1.3-.4l3 1.2c.5.2.8.8.6 1.3l-.6 1.9c-.2.7-.8 1.1-1.5 1.1C11.5 19.1 4.9 12.5 4.9 5.3c0-.7.4-1.3 1.1-1.5Z"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linejoin="round"
            />
          </svg>
          <input
            v-model="form.phone"
            class="form-field__input"
            :class="{ 'form-field__input--error': errors.phone }"
            type="tel"
            name="phone"
            inputmode="tel"
            placeholder="+7 900 000-00-00"
            autocomplete="tel"
            :disabled="isSubmitting"
          />
        </span>
        <span v-if="errors.phone" class="form-field__error">{{ errors.phone }}</span>
      </label>

      <label class="form-field">
        <span class="form-field__label">Пароль</span>
        <span class="form-field__control">
          <svg class="form-field__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="5" y="10.5" width="14" height="9.5" rx="2.6" stroke="currentColor" stroke-width="1.9" />
            <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
          </svg>
          <input
            v-model="form.password"
            class="form-field__input"
            :class="{ 'form-field__input--error': errors.password }"
            type="password"
            name="password"
            placeholder="Введите пароль"
            :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
            :data-autofocus="mode === 'login' ? '' : undefined"
            :disabled="isSubmitting"
          />
        </span>
        <span v-if="errors.password" class="form-field__error">{{ errors.password }}</span>
      </label>

      <button class="primary-button" type="submit" :disabled="isSubmitting">
        {{ submitLabel }}
      </button>

      <p class="auth-form__switch">
        <template v-if="mode === 'login'">
          Нет аккаунта?
          <button type="button" class="auth-form__link" @click="switchMode('register')">
            Зарегистрироваться
          </button>
        </template>
        <template v-else>
          Уже есть аккаунт?
          <button type="button" class="auth-form__link" @click="switchMode('login')">
            Войти
          </button>
        </template>
      </p>
    </form>
  </BaseModal>
</template>

<style scoped>
.auth-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  padding: 5px;
  margin-top: 22px;
  background: var(--color-control);
  border-radius: 16px;
}

.auth-tabs__button {
  min-height: 44px;
  padding: 0 12px;
  color: #666970;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 12px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease,
    box-shadow 0.18s ease;
}

.auth-tabs__button:hover {
  color: var(--color-text);
}

.auth-tabs__button--active {
  color: var(--color-text);
  background: var(--color-surface);
  box-shadow: 0 2px 10px rgba(31, 32, 36, 0.08);
}

.auth-tabs__button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.auth-form {
  gap: 18px;
  margin-top: 18px;
}

.auth-form__error {
  margin: 0;
  padding: 11px 14px;
  color: #c02648;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 13px;
}

.auth-form__switch {
  margin: 0;
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 500;
  text-align: center;
}

.auth-form__link {
  padding: 0;
  color: var(--color-brand);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  background: transparent;
  border: 0;
}

.auth-form__link:hover {
  text-decoration: underline;
}

.auth-form__link:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
  border-radius: 6px;
}
</style>
