<script setup>
import { formatPrice } from '@/services/catalogData'

defineProps({
  product: {
    type: Object,
    required: true,
  },
  quantity: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['open', 'add', 'increment', 'decrement'])
</script>

<template>
  <article class="product-card">
    <button
      type="button"
      class="product-card__image-button"
      :aria-label="`Открыть описание: ${product.name}`"
      @click="emit('open', product)"
    >
      <img
        :src="product.image"
        :alt="product.name"
        class="product-card__image"
        loading="lazy"
      />
    </button>

    <div class="product-card__body">
      <div class="product-card__top">
        <span class="product-card__price">{{ formatPrice(product.price) }}</span>

        <div v-if="quantity > 0" class="product-card__stepper">
          <button
            type="button"
            class="product-card__stepper-button"
            :aria-label="`Уменьшить количество: ${product.name}`"
            @click="emit('decrement', product.id)"
          >
            <svg width="12" height="2" viewBox="0 0 12 2" fill="none" aria-hidden="true">
              <path d="M1 1h10" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
          <span class="product-card__quantity">{{ quantity }}</span>
          <button
            type="button"
            class="product-card__stepper-button"
            :aria-label="`Увеличить количество: ${product.name}`"
            @click="emit('increment', product.id)"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M6 1v10M1 6h10"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </div>

        <button
          v-else
          type="button"
          class="product-card__add"
          :aria-label="`Добавить в корзину: ${product.name}`"
          @click="emit('add', product.id)"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M7 1.5v11M1.5 7h11"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      <button
        type="button"
        class="product-card__name-button"
        @click="emit('open', product)"
      >
        <span class="product-card__name">{{ product.name }}</span>
        <span class="product-card__unit">{{ product.unit }}</span>
      </button>
    </div>
  </article>
</template>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  padding: 10px;
  background: var(--color-surface);
  border-radius: 22px;
  box-shadow: 0 2px 10px rgba(31, 32, 36, 0.03);
  transition:
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.product-card:hover {
  box-shadow: 0 12px 30px rgba(31, 32, 36, 0.09);
  transform: translateY(-2px);
}

.product-card__image-button {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  background: #f7f7f8;
  border: 0;
  border-radius: 16px;
}

.product-card__image-button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.32);
  outline-offset: 2px;
}

.product-card__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
  transition: transform 0.25s ease;
}

.product-card:hover .product-card__image {
  transform: scale(1.035);
}

.product-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  padding: 10px 4px 2px;
}

.product-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 36px;
}

.product-card__price {
  color: var(--color-text);
  font-size: 18px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.03em;
  white-space: nowrap;
}

.product-card__add {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  color: #ffffff;
  cursor: pointer;
  background: var(--color-brand);
  border: 0;
  border-radius: 50%;
  transition:
    background-color 0.18s ease,
    transform 0.15s ease,
    box-shadow 0.18s ease;
}

.product-card__add:hover {
  background: #f02d51;
  box-shadow: 0 6px 14px rgba(255, 59, 92, 0.3);
  transform: scale(1.05);
}

.product-card__add:active {
  transform: scale(0.96);
}

.product-card__add:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.32);
  outline-offset: 2px;
}

.product-card__stepper {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 2px;
  height: 34px;
  padding: 2px;
  background: rgba(255, 59, 92, 0.1);
  border-radius: 99px;
}

.product-card__stepper-button {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  color: var(--color-brand);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 50%;
  transition: background-color 0.15s ease;
}

.product-card__stepper-button:hover {
  background: var(--color-surface);
}

.product-card__stepper-button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.32);
  outline-offset: 1px;
}

.product-card__quantity {
  min-width: 20px;
  color: var(--color-brand);
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  text-align: center;
}

.product-card__name-button {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  padding: 0;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 8px;
}

.product-card__name-button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.32);
  outline-offset: 2px;
}

.product-card__name {
  display: -webkit-box;
  overflow: hidden;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.28;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  transition: color 0.18s ease;
}

.product-card__name-button:hover .product-card__name {
  color: var(--color-brand);
}

.product-card__unit {
  margin-top: auto;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
}

@media (max-width: 560px) {
  .product-card {
    padding: 8px;
    border-radius: 18px;
  }

  .product-card__image-button {
    border-radius: 13px;
  }

  .product-card__body {
    padding: 8px 2px 2px;
  }

  .product-card__price {
    font-size: 16px;
  }

  .product-card__add,
  .product-card__stepper {
    height: 30px;
  }

  .product-card__add {
    width: 30px;
  }

  .product-card__stepper-button {
    width: 26px;
    height: 26px;
  }

  .product-card__name {
    font-size: 13px;
  }
}
</style>
