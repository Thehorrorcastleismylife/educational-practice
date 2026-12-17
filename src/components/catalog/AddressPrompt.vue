<script setup>
import { useShopStore } from '@/composables/useShopStore'

const { openModal } = useShopStore()
</script>

<template>
  <aside class="address-prompt" aria-label="Адрес доставки">
    <div class="address-prompt__icon" aria-hidden="true">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path
          d="M14 25s8-7.6 8-14a8 8 0 1 0-16 0c0 6.4 8 14 8 14Z"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linejoin="round"
        />
        <circle cx="14" cy="11" r="2.8" stroke="currentColor" stroke-width="2.2" />
      </svg>
    </div>

    <h2 class="address-prompt__title">Укажите адрес</h2>
    <p class="address-prompt__text">
      Чтобы увидеть корзину и оформить заказ, выберите адрес доставки.
    </p>

    <button
      type="button"
      class="primary-button address-prompt__button"
      @click="openModal('address')"
    >
      Выберите адрес
    </button>
  </aside>
</template>

<style scoped>
.address-prompt {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 34px 22px 26px;
  text-align: center;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 6px 28px rgba(31, 32, 36, 0.08);
}

.address-prompt__icon {
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.09);
  border-radius: 50%;
}

.address-prompt__title {
  margin: 18px 0 0;
  color: var(--color-text);
  font-size: 22px;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.address-prompt__text {
  margin: 9px 0 0;
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.45;
}

.address-prompt__button {
  width: 100%;
  min-height: 52px;
  margin-top: 22px;
  font-size: 15px;
  border-radius: 16px;
}

@media (max-width: 1023px) {
  .address-prompt {
    padding: 24px 20px 20px;
  }
}
</style>
