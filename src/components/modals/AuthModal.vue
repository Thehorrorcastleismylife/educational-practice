<script setup>
import { ref, watch } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { signInByPhone } from '@/services/fakeApi'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  initialPhone: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close', 'submit'])

const phone = ref('')
const isSubmitting = ref(false)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      phone.value = props.initialPhone
      isSubmitting.value = false
    }
  },
)

function handleClose() {
  if (!isSubmitting.value) {
    emit('close')
  }
}

async function handleSubmit() {
  if (isSubmitting.value) return

  isSubmitting.value = true
  try {
    const response = await signInByPhone(phone.value.trim())
    emit('submit', response.phone)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <BaseModal
    :open="open"
    title="Вход или регистрация"
    description="Введите номер телефона, чтобы войти или зарегистрироваться."
    @close="handleClose"
  >
    <form class="modal-form" @submit.prevent="handleSubmit">
      <label class="form-field">
        <span class="form-field__label">Номер телефона</span>
        <span class="form-field__control">
          <svg
            class="form-field__icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M7.1 3.8 9 3.2c.5-.2 1.1.1 1.3.6l1.2 3c.2.5 0 1-.4 1.3L9.6 9.2a13.7 13.7 0 0 0 5.2 5.2l1.1-1.5c.3-.4.8-.6 1.3-.4l3 1.2c.5.2.8.8.6 1.3l-.6 1.9c-.2.7-.8 1.1-1.5 1.1C11.5 19.1 4.9 12.5 4.9 5.3c0-.7.4-1.3 1.1-1.5Z"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linejoin="round"
            />
          </svg>
          <input
            v-model="phone"
            class="form-field__input"
            type="text"
            name="phone"
            inputmode="tel"
            placeholder="Введите номер телефона"
            autocomplete="tel"
            data-autofocus
            :disabled="isSubmitting"
          />
        </span>
      </label>

      <button class="primary-button" type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? 'Входим…' : 'Продолжить' }}
      </button>
    </form>
  </BaseModal>
</template>
