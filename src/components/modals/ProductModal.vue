<script setup>
import { computed, ref, watch } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { CATEGORIES, formatPrice } from '@/services/catalogData'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  product: {
    type: Object,
    default: null,
  },
  cartQuantity: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['close', 'add'])

const quantity = ref(1)

const categoryName = computed(() => {
  if (!props.product) return ''
  return CATEGORIES.find((category) => category.id === props.product.categoryId)?.name ?? ''
})

const totalPrice = computed(() => {
  if (!props.product) return 0
  return props.product.price * quantity.value
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      quantity.value = 1
    }
  },
)

function decreaseQuantity() {
  if (quantity.value > 1) {
    quantity.value -= 1
  }
}

function increaseQuantity() {
  quantity.value += 1
}

function addToCart() {
  if (!props.product) return
  emit('add', { productId: props.product.id, quantity: quantity.value })
}
</script>

<template>
  <BaseModal
    :open="open && Boolean(product)"
    :title="product ? product.name : 'Товар'"
    size="wide"
    hide-header
    @close="emit('close')"
  >
    <div v-if="product" class="product-modal">
      <div class="product-modal__media">
        <img :src="product.image" :alt="product.name" class="product-modal__image" />
      </div>

      <div class="product-modal__content">
        <span v-if="categoryName" class="product-modal__category">{{ categoryName }}</span>

        <h2 class="product-modal__title">{{ product.name }}</h2>

        <div class="product-modal__meta">
          <span class="product-modal__unit">{{ product.unit }}</span>
          <span v-if="cartQuantity > 0" class="product-modal__in-cart">
            В корзине: {{ cartQuantity }} шт.
          </span>
        </div>

        <div class="product-modal__price">{{ formatPrice(product.price) }}</div>

        <p class="product-modal__description">{{ product.description }}</p>

        <div class="product-modal__composition">
          <span class="product-modal__composition-title">Состав</span>
          <p class="product-modal__composition-text">{{ product.composition }}</p>
        </div>

        <div class="product-modal__actions">
          <div class="product-modal__stepper">
            <button
              type="button"
              class="product-modal__stepper-button"
              aria-label="Уменьшить количество"
              :disabled="quantity <= 1"
              @click="decreaseQuantity"
            >
              <svg width="14" height="2" viewBox="0 0 14 2" fill="none" aria-hidden="true">
                <path d="M1 1h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </button>
            <span class="product-modal__quantity" aria-live="polite">{{ quantity }}</span>
            <button
              type="button"
              class="product-modal__stepper-button"
              aria-label="Увеличить количество"
              @click="increaseQuantity"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M7 1v12M1 7h12"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
            </button>
          </div>

          <button type="button" class="primary-button product-modal__add" @click="addToCart">
            В корзину · {{ formatPrice(totalPrice) }}
          </button>
        </div>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.product-modal {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  min-height: 540px;
}

.product-modal__media {
  display: grid;
  place-items: center;
  padding: 32px;
  background: #f5f5f7;
}

.product-modal__image {
  width: 100%;
  max-width: 400px;
  aspect-ratio: 1 / 1;
  object-fit: contain;
  user-select: none;
}

.product-modal__content {
  display: flex;
  flex-direction: column;
  padding: 36px 34px 32px;
}

.product-modal__category {
  align-self: flex-start;
  padding: 6px 11px;
  color: var(--color-brand);
  font-size: 12px;
  font-weight: 700;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 9px;
}

.product-modal__title {
  margin: 14px 26px 0 0;
  color: var(--color-text);
  font-size: clamp(22px, 2.3vw, 29px);
  font-weight: 800;
  line-height: 1.17;
  letter-spacing: -0.035em;
}

.product-modal__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.product-modal__unit,
.product-modal__in-cart {
  padding: 5px 10px;
  color: #646770;
  font-size: 12px;
  font-weight: 600;
  background: var(--color-control);
  border-radius: 9px;
}

.product-modal__in-cart {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.09);
}

.product-modal__price {
  margin-top: 18px;
  color: var(--color-text);
  font-size: 32px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
}

.product-modal__description {
  margin: 16px 0 0;
  color: #4e5159;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.5;
}

.product-modal__composition {
  margin-top: 16px;
  padding: 13px 15px;
  background: #f7f7f8;
  border-radius: 14px;
}

.product-modal__composition-title {
  display: block;
  color: var(--color-text);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.product-modal__composition-text {
  margin: 5px 0 0;
  color: #73767e;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.45;
}

.product-modal__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding-top: 24px;
}

.product-modal__stepper {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  height: 56px;
  padding: 4px;
  background: var(--color-control);
  border-radius: 18px;
}

.product-modal__stepper-button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  color: var(--color-text);
  cursor: pointer;
  background: var(--color-surface);
  border: 0;
  border-radius: 14px;
  transition:
    color 0.16s ease,
    background-color 0.16s ease;
}

.product-modal__stepper-button:hover:not(:disabled) {
  color: var(--color-brand);
  background: #fff5f7;
}

.product-modal__stepper-button:disabled {
  cursor: default;
  opacity: 0.4;
}

.product-modal__stepper-button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.3);
  outline-offset: 1px;
}

.product-modal__quantity {
  min-width: 30px;
  color: var(--color-text);
  font-size: 17px;
  font-weight: 800;
  line-height: 1;
  text-align: center;
}

.product-modal__add {
  flex: 1;
  min-width: 0;
  min-height: 56px;
  padding: 0 18px;
  font-size: 15px;
  white-space: nowrap;
}

@media (max-width: 760px) {
  .product-modal {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .product-modal__media {
    padding: 18px;
  }

  .product-modal__image {
    max-width: 240px;
  }

  .product-modal__content {
    padding: 22px 20px 24px;
  }

  .product-modal__title {
    margin-right: 0;
    font-size: 22px;
  }

  .product-modal__price {
    font-size: 28px;
  }
}

@media (max-width: 420px) {
  .product-modal__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .product-modal__stepper {
    justify-content: space-between;
  }
}
</style>
