<script setup>
import { computed } from 'vue'
import { formatPrice } from '@/services/catalogData'

const props = defineProps({
  order: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['action'])

const isTaken = computed(() => props.order.status === 'taken')

const itemsLabel = computed(() => {
  const count = props.order.itemsCount
  const mod10 = count % 10
  const mod100 = count % 100

  let word = 'товаров'
  if (mod10 === 1 && mod100 !== 11) word = 'товар'
  else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) word = 'товара'

  return `${count} ${word}`
})
</script>

<template>
  <article class="order-card" :class="{ 'order-card--taken': isTaken }">
    <header class="order-card__head">
      <div>
        <span class="order-card__number">Заказ {{ order.number }}</span>
        <span class="order-card__ready">Готов к выдаче в {{ order.readyAt }}</span>
      </div>
      <span class="order-card__status" :class="{ 'order-card__status--taken': isTaken }">
        {{ isTaken ? 'В работе' : 'Доступен' }}
      </span>
    </header>

    <div class="order-card__address">
      <svg width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 14.2s4.6-4.1 4.6-7.7a4.6 4.6 0 1 0-9.2 0C3.4 10.1 8 14.2 8 14.2Z"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <circle cx="8" cy="6.5" r="1.6" stroke="currentColor" stroke-width="1.6" />
      </svg>
      <span>{{ order.address }}</span>
    </div>

    <div class="order-card__meta">
      <span class="order-card__chip">{{ itemsLabel }}</span>
      <span class="order-card__chip">{{ order.distance }}</span>
      <span class="order-card__chip">Клиент: {{ order.customer }}</span>
    </div>

    <p v-if="order.comment" class="order-card__comment">{{ order.comment }}</p>

    <footer class="order-card__footer">
      <div class="order-card__money">
        <span class="order-card__money-label">Вознаграждение</span>
        <strong class="order-card__money-value">{{ formatPrice(order.fee) }}</strong>
        <span class="order-card__money-note">Заказ на {{ formatPrice(order.total) }}</span>
      </div>

      <button
        type="button"
        class="order-card__button"
        :class="isTaken ? 'order-card__button--release' : 'primary-button'"
        @click="emit('action', order)"
      >
        {{ isTaken ? 'Отдать заказ' : 'Взять заказ' }}
      </button>
    </footer>
  </article>
</template>

<style scoped>
.order-card {
  display: flex;
  flex-direction: column;
  gap: 13px;
  padding: 18px;
  background: #f7f7f8;
  border: 1.5px solid transparent;
  border-radius: 22px;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.order-card:hover {
  box-shadow: 0 10px 24px rgba(31, 32, 36, 0.07);
}

.order-card--taken {
  background: #fff7f9;
  border-color: rgba(255, 59, 92, 0.28);
}

.order-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.order-card__number {
  display: block;
  color: var(--color-text);
  font-size: 17px;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.order-card__ready {
  display: block;
  margin-top: 4px;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}

.order-card__status {
  flex: none;
  padding: 5px 10px;
  color: #1f9d63;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
  background: rgba(31, 157, 99, 0.1);
  border-radius: 9px;
}

.order-card__status--taken {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.1);
}

.order-card__address {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: var(--color-text);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.35;
}

.order-card__address svg {
  flex: none;
  margin-top: 2px;
  color: var(--color-brand);
}

.order-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.order-card__chip {
  display: inline-flex;
  align-items: center;
  padding: 5px 9px;
  color: #646770;
  font-size: 12px;
  font-weight: 600;
  background: var(--color-surface);
  border-radius: 9px;
}

.order-card__comment {
  padding: 10px 12px;
  margin: 0;
  color: #6b6e76;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  background: rgba(255, 255, 255, 0.72);
  border-radius: 12px;
}

.order-card__footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 3px;
}

.order-card__money {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.order-card__money-label {
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 600;
}

.order-card__money-value {
  color: var(--color-text);
  font-size: 19px;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.order-card__money-note {
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 600;
}

.order-card__button {
  flex: none;
  min-height: 46px;
  padding: 0 18px;
  font-size: 14px;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
  border-radius: 14px;
}

.order-card__button--release {
  color: var(--color-brand);
  background: var(--color-surface);
  border: 1.5px solid rgba(255, 59, 92, 0.32);
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease;
}

.order-card__button--release:hover {
  background: rgba(255, 59, 92, 0.07);
  border-color: rgba(255, 59, 92, 0.5);
}

.order-card__button--release:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.3);
  outline-offset: 2px;
}

@media (max-width: 560px) {
  .order-card {
    padding: 15px;
    border-radius: 19px;
  }

  .order-card__footer {
    align-items: stretch;
    flex-direction: column;
  }

  .order-card__button {
    width: 100%;
  }
}
</style>
