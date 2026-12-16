<script setup>
import { ref, watch } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { saveDeliveryAddress } from '@/services/fakeApi'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  initialAddress: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close', 'save'])

const address = ref('')
const isSaving = ref(false)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      address.value = props.initialAddress
      isSaving.value = false
    }
  },
)

function handleClose() {
  if (!isSaving.value) {
    emit('close')
  }
}

async function handleSubmit() {
  if (isSaving.value) return

  isSaving.value = true
  try {
    const response = await saveDeliveryAddress(address.value.trim())
    emit('save', response.address)
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <BaseModal
    :open="open"
    title="Адрес доставки"
    description="Введите адрес одной строкой — этого достаточно."
    @close="handleClose"
  >
    <form class="modal-form" @submit.prevent="handleSubmit">
      <label class="form-field">
        <span class="form-field__label">Куда доставить</span>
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
              d="M12 21s7-5.4 7-11.5A7 7 0 0 0 5 9.5C5 15.6 12 21 12 21Z"
              stroke="currentColor"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" stroke-width="2" />
          </svg>
          <input
            v-model="address"
            class="form-field__input"
            type="text"
            name="address"
            placeholder="Город, улица, дом, квартира"
            autocomplete="street-address"
            data-autofocus
            :disabled="isSaving"
          />
        </span>
      </label>

      <button class="primary-button" type="submit" :disabled="isSaving">
        {{ isSaving ? 'Сохраняем…' : 'Сохранить адрес' }}
      </button>
    </form>
  </BaseModal>
</template>
