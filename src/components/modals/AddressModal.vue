<script setup>
import { ref, watch } from 'vue'
import addressIcon from '@/assets/images/other/символ адреса.png'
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
          <img
            :src="addressIcon"
            class="form-field__icon form-field__icon--image"
            alt=""
            aria-hidden="true"
          />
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
