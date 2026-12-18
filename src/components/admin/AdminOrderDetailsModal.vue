<script setup>
import { computed, reactive, ref, watch } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { formatPrice } from '@/services/catalogData'
import {
  getNextOrderStatuses,
  getOrderStatusLabel,
  getOrderStatusTone,
} from '@/constants/orderStatuses'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  order: {
    type: Object,
    default: null,
  },
  couriers: {
    type: Array,
    default: () => [],
  },
  isSubmitting: {
    type: Boolean,
    default: false,
  },
  errorMessage: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close', 'assign-courier', 'change-status', 'cancel-order'])

const selectedCourierId = ref('')
const nextStatus = ref('')
const showCancelForm = ref(false)
const cancelReason = ref('')
const cancelError = ref('')
const statusError = ref('')

const isFinal = computed(() =>
  props.order ? ['delivered', 'cancelled'].includes(props.order.status) : false,
)

const statusLabel = computed(() =>
  props.order ? getOrderStatusLabel(props.order.status) : '',
)

const statusTone = computed(() =>
  props.order ? getOrderStatusTone(props.order.status) : 'neutral',
)

const allowedNextStatuses = computed(() => {
  if (!props.order) return []
  return getNextOrderStatuses(props.order.status)
})

const assignableCouriers = computed(() => {
  const currentId = props.order?.courier?.id ?? ''
  return props.couriers.filter(
    (courier) => courier.status === 'online' || courier.id === currentId,
  )
})

const itemsCount = computed(() =>
  (props.order?.items ?? []).reduce((sum, item) => sum + item.quantity, 0),
)

watch(
  () => [props.open, props.order?.id],
  ([isOpen]) => {
    if (!isOpen) return

    selectedCourierId.value = props.order?.courier?.id ?? ''
    nextStatus.value = ''
    showCancelForm.value = false
    cancelReason.value = ''
    cancelError.value = ''
    statusError.value = ''
  },
)

function handleClose() {
  if (!props.isSubmitting) {
    emit('close')
  }
}

function handleAssign() {
  if (!props.order || !selectedCourierId.value || props.isSubmitting) return
  emit('assign-courier', { orderId: props.order.id, courierId: selectedCourierId.value })
}

function handleStatusChange() {
  statusError.value = ''

  if (!nextStatus.value) {
    statusError.value = 'Выберите новый статус'
    return
  }

  if (nextStatus.value === 'cancelled') {
    showCancelForm.value = true
    nextStatus.value = ''
    return
  }

  emit('change-status', { orderId: props.order.id, status: nextStatus.value })
  nextStatus.value = ''
}

function openCancelForm() {
  showCancelForm.value = true
  cancelError.value = ''
}

function submitCancel() {
  const reason = cancelReason.value.trim()
  if (!reason) {
    cancelError.value = 'Укажите причину отмены'
    return
  }

  cancelError.value = ''
  emit('cancel-order', { orderId: props.order.id, reason })
}

function pluralizeItems(count) {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return 'товар'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товара'
  return 'товаров'
}
</script>

<template>
  <BaseModal
    :open="open && Boolean(order)"
    :title="order ? `Заказ № ${order.number || order.id}` : 'Заказ'"
    :description="order?.date"
    size="wide"
    @close="handleClose"
  >
    <div v-if="order" class="admin-order">
      <div class="admin-order__top">
        <span class="admin-order__status" :class="`admin-order__status--${statusTone}`">
          {{ statusLabel }}
        </span>
        <span class="admin-order__count">
          {{ itemsCount }} {{ pluralizeItems(itemsCount) }} · {{ formatPrice(order.total) }}
        </span>
      </div>

      <p v-if="errorMessage" class="admin-order__alert" role="alert">{{ errorMessage }}</p>

      <div class="admin-order__grid">
        <section class="admin-order__section">
          <h3 class="admin-order__section-title">Состав заказа</h3>
          <ul class="admin-order__items">
            <li v-for="item in order.items" :key="item.id" class="admin-order__item">
              <div class="admin-order__item-info">
                <span class="admin-order__item-name">{{ item.name }}</span>
                <span class="admin-order__item-meta">
                  {{ item.quantity }} шт. × {{ formatPrice(item.price) }}
                </span>
              </div>
              <strong class="admin-order__item-sum">
                {{ formatPrice(item.price * item.quantity) }}
              </strong>
            </li>
          </ul>
          <div class="admin-order__total">
            <span>Итого</span>
            <strong>{{ formatPrice(order.total) }}</strong>
          </div>
        </section>

        <section class="admin-order__section">
          <h3 class="admin-order__section-title">Клиент и доставка</h3>
          <dl class="admin-order__info">
            <div>
              <dt>Клиент</dt>
              <dd>{{ order.customer?.name || 'Не указан' }}</dd>
            </div>
            <div>
              <dt>Телефон</dt>
              <dd>{{ order.customer?.phone || 'Не указан' }}</dd>
            </div>
            <div>
              <dt>Адрес</dt>
              <dd>{{ order.address }}</dd>
            </div>
            <div>
              <dt>Комментарий</dt>
              <dd>{{ order.comment || 'Нет комментария' }}</dd>
            </div>
            <div v-if="order.status === 'cancelled' && order.cancelReason">
              <dt>Причина отмены</dt>
              <dd class="admin-order__cancel-reason">{{ order.cancelReason }}</dd>
            </div>
          </dl>
        </section>
      </div>

      <div class="admin-order__controls">
        <section class="admin-order__control-card">
          <h3 class="admin-order__section-title">Курьер</h3>
          <p class="admin-order__current">
            <template v-if="order.courier">
              Назначен: <strong>{{ order.courier.name }}</strong> · {{ order.courier.phone }}
            </template>
            <template v-else>Курьер ещё не назначен</template>
          </p>
          <div class="admin-order__control-row">
            <select
              v-model="selectedCourierId"
              class="admin-order__select"
              :disabled="isFinal || isSubmitting"
              aria-label="Выберите курьера"
            >
              <option value="">Выберите курьера</option>
              <option
                v-for="courier in assignableCouriers"
                :key="courier.id"
                :value="courier.id"
              >
                {{ courier.name }} · {{ courier.transport }}
                {{ courier.status === 'online' ? '' : '(не на смене)' }}
              </option>
            </select>
            <button
              type="button"
              class="admin-order__button admin-order__button--primary"
              :disabled="isFinal || isSubmitting || !selectedCourierId"
              @click="handleAssign"
            >
              {{ isSubmitting ? 'Сохраняем…' : 'Назначить' }}
            </button>
          </div>
        </section>

        <section class="admin-order__control-card">
          <h3 class="admin-order__section-title">Статус заказа</h3>
          <p class="admin-order__current">
            Текущий статус: <strong>{{ statusLabel }}</strong>
          </p>
          <div v-if="!isFinal" class="admin-order__control-row">
            <select
              v-model="nextStatus"
              class="admin-order__select"
              :disabled="isSubmitting || allowedNextStatuses.length === 0"
              aria-label="Новый статус заказа"
            >
              <option value="">Новый статус</option>
              <option v-for="status in allowedNextStatuses" :key="status" :value="status">
                {{ getOrderStatusLabel(status) }}
              </option>
            </select>
            <button
              type="button"
              class="admin-order__button admin-order__button--primary"
              :disabled="isSubmitting || !nextStatus"
              @click="handleStatusChange"
            >
              {{ isSubmitting ? 'Обновляем…' : 'Изменить статус' }}
            </button>
          </div>
          <p v-if="statusError" class="admin-order__field-error">{{ statusError }}</p>

          <button
            v-if="!isFinal && !showCancelForm"
            type="button"
            class="admin-order__cancel-button"
            :disabled="isSubmitting"
            @click="openCancelForm"
          >
            Отменить заказ
          </button>

          <div v-if="showCancelForm && !isFinal" class="admin-order__cancel-form">
            <label class="admin-order__cancel-label" for="admin-cancel-reason">
              Причина отмены
            </label>
            <textarea
              id="admin-cancel-reason"
              v-model="cancelReason"
              class="admin-order__textarea"
              rows="2"
              placeholder="Например: клиент попросил отменить заказ"
              :disabled="isSubmitting"
            ></textarea>
            <p v-if="cancelError" class="admin-order__field-error">{{ cancelError }}</p>
            <div class="admin-order__cancel-actions">
              <button
                type="button"
                class="admin-order__button"
                :disabled="isSubmitting"
                @click="showCancelForm = false"
              >
                Назад
              </button>
              <button
                type="button"
                class="admin-order__button admin-order__button--danger"
                :disabled="isSubmitting"
                @click="submitCancel"
              >
                {{ isSubmitting ? 'Отменяем…' : 'Подтвердить отмену' }}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.admin-order {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 22px 26px 26px;
  overflow-y: auto;
}

.admin-order__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.admin-order__status {
  padding: 7px 12px;
  font-size: 13px;
  font-weight: 800;
  border-radius: 10px;
}

.admin-order__status--brand {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.1);
}

.admin-order__status--warning {
  color: #b26a00;
  background: rgba(255, 170, 0, 0.14);
}

.admin-order__status--info {
  color: #1767b8;
  background: rgba(23, 103, 184, 0.11);
}

.admin-order__status--success {
  color: #1f9d63;
  background: rgba(31, 157, 99, 0.11);
}

.admin-order__status--danger {
  color: #c02648;
  background: rgba(255, 59, 92, 0.11);
}

.admin-order__status--neutral {
  color: #5d6068;
  background: var(--color-control);
}

.admin-order__count {
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 600;
}

.admin-order__alert {
  margin: 0;
  padding: 11px 14px;
  color: #c02648;
  font-size: 13px;
  font-weight: 600;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 13px;
}

.admin-order__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 14px;
}

.admin-order__section,
.admin-order__control-card {
  padding: 16px;
  background: #f7f7f8;
  border-radius: 18px;
}

.admin-order__section-title {
  margin: 0 0 12px;
  color: var(--color-text);
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.admin-order__items {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.admin-order__item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.admin-order__item-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.admin-order__item-name {
  color: #3e4047;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
}

.admin-order__item-meta {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 500;
}

.admin-order__item-sum {
  flex: none;
  color: var(--color-text);
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
}

.admin-order__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding-top: 12px;
  color: #666970;
  font-size: 13px;
  font-weight: 600;
  border-top: 1px solid #e4e4e8;
}

.admin-order__total strong {
  color: var(--color-text);
  font-size: 20px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.admin-order__info {
  display: flex;
  flex-direction: column;
  gap: 11px;
  margin: 0;
}

.admin-order__info dt {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 700;
}

.admin-order__info dd {
  margin: 3px 0 0;
  color: var(--color-text);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.admin-order__cancel-reason {
  color: #c02648 !important;
}

.admin-order__controls {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.admin-order__current {
  margin: 0 0 10px;
  color: #5f626a;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}

.admin-order__current strong {
  color: var(--color-text);
  font-weight: 700;
}

.admin-order__control-row {
  display: flex;
  gap: 8px;
}

.admin-order__select,
.admin-order__textarea {
  flex: 1;
  min-width: 0;
  min-height: 42px;
  padding: 8px 12px;
  color: var(--color-text);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  background: var(--color-surface);
  border: 2px solid transparent;
  border-radius: 12px;
  outline: none;
}

.admin-order__select:focus,
.admin-order__textarea:focus {
  border-color: var(--color-brand);
  box-shadow: 0 0 0 4px rgba(255, 59, 92, 0.1);
}

.admin-order__select:disabled,
.admin-order__textarea:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.admin-order__button {
  flex: none;
  min-height: 42px;
  padding: 0 14px;
  color: var(--color-text);
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  background: var(--color-surface);
  border: 0;
  border-radius: 12px;
  transition: background-color 0.18s ease;
}

.admin-order__button:hover:not(:disabled) {
  background: #e9e9ec;
}

.admin-order__button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.admin-order__button--primary {
  color: #ffffff;
  background: var(--color-brand);
}

.admin-order__button--primary:hover:not(:disabled) {
  background: #f02d51;
}

.admin-order__button--danger {
  color: #ffffff;
  background: #c02648;
}

.admin-order__button--danger:hover:not(:disabled) {
  background: #a81d3b;
}

.admin-order__button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.admin-order__cancel-button {
  width: 100%;
  min-height: 40px;
  margin-top: 10px;
  padding: 0 14px;
  color: #c02648;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  background: rgba(192, 38, 72, 0.08);
  border: 0;
  border-radius: 12px;
  transition: background-color 0.18s ease;
}

.admin-order__cancel-button:hover:not(:disabled) {
  background: rgba(192, 38, 72, 0.14);
}

.admin-order__cancel-button:focus-visible {
  outline: 3px solid rgba(192, 38, 72, 0.28);
  outline-offset: 2px;
}

.admin-order__cancel-form {
  margin-top: 10px;
  padding: 12px;
  background: rgba(192, 38, 72, 0.06);
  border-radius: 14px;
}

.admin-order__cancel-label {
  display: block;
  margin-bottom: 6px;
  color: #5f626a;
  font-size: 12px;
  font-weight: 700;
}

.admin-order__textarea {
  width: 100%;
  min-height: 64px;
  resize: vertical;
}

.admin-order__cancel-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}

.admin-order__field-error {
  margin: 8px 0 0;
  color: #c02648;
  font-size: 12px;
  font-weight: 600;
}

@media (max-width: 760px) {
  .admin-order {
    padding: 18px 16px 22px;
  }

  .admin-order__grid,
  .admin-order__controls {
    grid-template-columns: 1fr;
  }

  .admin-order__control-row {
    flex-direction: column;
  }

  .admin-order__button {
    width: 100%;
  }
}
</style>
