<script setup>
import { computed } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { formatPrice } from '@/services/catalogData'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  action: {
    type: String,
    default: null,
  },
  order: {
    type: Object,
    default: null,
  },
  isSubmitting: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'confirm'])

const isTakeAction = computed(() => props.action === 'take')

const modalTitle = computed(() => {
  if (!props.order) return 'Заказ'
  return isTakeAction.value
    ? `Взять заказ ${props.order.number}?`
    : `Отдать заказ ${props.order.number}?`
})

const modalDescription = computed(() =>
  isTakeAction.value
    ? 'Заказ появится в разделе «Мои заказы».'
    : 'Заказ вернётся в список доступных и станет доступен другим курьерам.',
)

const confirmLabel = computed(() => {
  if (props.isSubmitting) {
    return isTakeAction.value ? 'Берём заказ…' : 'Отдаём заказ…'
  }
  return isTakeAction.value ? 'Взять заказ' : 'Отдать заказ'
})

const itemsLabel = computed(() => {
  if (!props.order) return ''
  const count = props.order.itemsCount
  const mod10 = count % 10
  const mod100 = count % 100

  let word = 'товаров'
  if (mod10 === 1 && mod100 !== 11) word = 'товар'
  else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) word = 'товара'

  return `${count} ${word}`
})

function handleClose() {
  if (!props.isSubmitting) {
    emit('close')
  }
}
</script>

<template>
  <BaseModal
    :open="open && Boolean(order)"
    :title="modalTitle"
    :description="modalDescription"
    @close="handleClose"
  >
    <div v-if="order" class="order-action">
      <div class="order-action__summary">
        <div class="order-action__row">
          <span>Адрес</span>
          <strong>{{ order.address }}</strong>
        </div>
        <div class="order-action__row">
          <span>Клиент</span>
          <strong>{{ order.customer }} · {{ order.customerPhone }}</strong>
        </div>
        <div class="order-action__row">
          <span>Состав</span>
          <strong>{{ itemsLabel }} · {{ formatPrice(order.total) }}</strong>
        </div>
        <div class="order-action__row">
          <span>Вознаграждение</span>
          <strong class="order-action__fee">{{ formatPrice(order.fee) }}</strong>
        </div>
      </div>

      <div class="order-action__buttons">
        <button
          type="button"
          class="order-action__cancel"
          :disabled="isSubmitting"
          @click="handleClose"
        >
          Отмена
        </button>
        <button
          type="button"
          class="primary-button order-action__confirm"
          :disabled="isSubmitting"
          @click="emit('confirm')"
        >
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.order-action {
  display: flex;
  flex-direction: column;
  gap: 22px;
  margin-top: 22px;
}

.order-action__summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #f7f7f8;
  border-radius: 16px;
}

.order-action__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 600;
}

.order-action__row strong {
  max-width: 68%;
  color: var(--color-text);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.35;
  text-align: right;
}

.order-action__row .order-action__fee {
  color: var(--color-brand);
  font-size: 16px;
  font-weight: 800;
}

.order-action__buttons {
  display: flex;
  gap: 10px;
}

.order-action__cancel {
  flex: 1;
  min-height: 54px;
  padding: 0 18px;
  color: var(--color-text);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  background: var(--color-control);
  border: 0;
  border-radius: 16px;
  transition: background-color 0.18s ease;
}

.order-action__cancel:hover:not(:disabled) {
  background: var(--color-control-hover);
}

.order-action__cancel:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.order-action__cancel:disabled {
  cursor: wait;
  opacity: 0.65;
}

.order-action__confirm {
  flex: 1.4;
  min-height: 54px;
  padding: 0 18px;
  font-size: 15px;
  border-radius: 16px;
}

@media (max-width: 420px) {
  .order-action__buttons {
    flex-direction: column-reverse;
  }

  .order-action__row {
    flex-direction: column;
    gap: 4px;
  }

  .order-action__row strong {
    max-width: none;
    text-align: left;
  }
}
</style>
