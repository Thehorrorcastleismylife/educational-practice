<script setup>
import { computed } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { formatPrice } from '@/services/catalogData'
import { getOrderStatusLabel, getOrderStatusTone } from '@/constants/orderStatuses'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  order: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close'])

const statusLabel = computed(() =>
  props.order ? getOrderStatusLabel(props.order.status) : '',
)

const statusTone = computed(() =>
  props.order ? getOrderStatusTone(props.order.status) : 'neutral',
)

const itemsCount = computed(() =>
  (props.order?.items ?? []).reduce((sum, item) => sum + item.quantity, 0),
)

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
    @close="emit('close')"
  >
    <div v-if="order" class="order-details">
      <div class="order-details__status-row">
        <span class="order-details__status" :class="`order-details__status--${statusTone}`">
          {{ statusLabel }}
        </span>
        <span class="order-details__count">
          {{ itemsCount }} {{ pluralizeItems(itemsCount) }}
        </span>
      </div>

      <div class="order-details__grid">
        <section class="order-details__section">
          <h3 class="order-details__title">Состав заказа</h3>
          <ul class="order-details__items">
            <li v-for="item in order.items" :key="item.id" class="order-details__item">
              <div class="order-details__item-info">
                <span class="order-details__item-name">{{ item.name }}</span>
                <span class="order-details__item-meta">
                  {{ item.quantity }} шт. × {{ formatPrice(item.price) }}
                </span>
              </div>
              <strong class="order-details__item-sum">
                {{ formatPrice(item.price * item.quantity) }}
              </strong>
            </li>
          </ul>
          <div class="order-details__total">
            <span>Итого</span>
            <strong>{{ formatPrice(order.total) }}</strong>
          </div>
        </section>

        <section class="order-details__section">
          <h3 class="order-details__title">Доставка</h3>
          <dl class="order-details__info">
            <div>
              <dt>Адрес</dt>
              <dd>{{ order.address }}</dd>
            </div>
            <div>
              <dt>Комментарий</dt>
              <dd>{{ order.comment || 'Нет комментария' }}</dd>
            </div>
            <div v-if="order.courier">
              <dt>Курьер</dt>
              <dd>{{ order.courier.name }} · {{ order.courier.phone }}</dd>
            </div>
            <div v-else>
              <dt>Курьер</dt>
              <dd>Ещё не назначен</dd>
            </div>
            <div v-if="order.status === 'cancelled' && order.cancelReason">
              <dt>Причина отмены</dt>
              <dd class="order-details__cancel">{{ order.cancelReason }}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.order-details {
  padding: 24px 28px 28px;
  overflow-y: auto;
}

.order-details__status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.order-details__status {
  padding: 7px 12px;
  font-size: 13px;
  font-weight: 800;
  border-radius: 10px;
}

.order-details__status--brand {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.1);
}

.order-details__status--warning {
  color: #b26a00;
  background: rgba(255, 170, 0, 0.14);
}

.order-details__status--info {
  color: #1767b8;
  background: rgba(23, 103, 184, 0.11);
}

.order-details__status--success {
  color: #1f9d63;
  background: rgba(31, 157, 99, 0.11);
}

.order-details__status--danger {
  color: #c02648;
  background: rgba(255, 59, 92, 0.11);
}

.order-details__status--neutral {
  color: #5d6068;
  background: var(--color-control);
}

.order-details__count {
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 600;
}

.order-details__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
  gap: 22px;
}

.order-details__section {
  padding: 18px;
  background: #f7f7f8;
  border-radius: 20px;
}

.order-details__title {
  margin: 0 0 14px;
  color: var(--color-text);
  font-size: 16px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.order-details__items {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.order-details__item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.order-details__item-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.order-details__item-name {
  color: #3e4047;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.order-details__item-meta {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 500;
}

.order-details__item-sum {
  flex: none;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 800;
  white-space: nowrap;
}

.order-details__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  padding-top: 14px;
  color: #666970;
  font-size: 14px;
  font-weight: 600;
  border-top: 1px solid #e4e4e8;
}

.order-details__total strong {
  color: var(--color-text);
  font-size: 21px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.order-details__info {
  display: flex;
  flex-direction: column;
  gap: 13px;
  margin: 0;
}

.order-details__info dt {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 700;
}

.order-details__info dd {
  margin: 4px 0 0;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.order-details__cancel {
  color: #c02648 !important;
}

@media (max-width: 760px) {
  .order-details {
    padding: 18px 16px 22px;
  }

  .order-details__grid {
    grid-template-columns: 1fr;
  }
}
</style>
