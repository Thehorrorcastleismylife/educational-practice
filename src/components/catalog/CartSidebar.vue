<script setup>
import { ref, watch } from 'vue'
import { useShopStore } from '@/composables/useShopStore'
import { checkoutOrder } from '@/services/fakeApi'
import { formatPrice } from '@/services/catalogData'
import { getOrderStatusLabel } from '@/constants/orderStatuses'

const {
  state,
  cartDetails,
  cartCount,
  cartTotal,
  isAuthorized,
  openModal,
  openAuth,
  incrementCartItem,
  decrementCartItem,
  removeFromCart,
  clearCart,
  setAddress,
} = useShopStore()

const deliveryAddress = ref(state.address)
const comment = ref('')
const isCheckingOut = ref(false)
const checkoutError = ref('')
const orderResult = ref(null)

watch(
  () => state.address,
  (value) => {
    deliveryAddress.value = value || ''
  },
)

function pluralizeItems(count) {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return 'товар'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товара'
  return 'товаров'
}

function scrollToCatalog() {
  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function handleCheckout() {
  if (isCheckingOut.value) return

  checkoutError.value = ''

  if (!isAuthorized.value) {
    openAuth('login')
    return
  }

  if (cartDetails.value.length === 0) {
    checkoutError.value = 'Корзина пуста — добавьте товары из каталога.'
    return
  }

  const address = deliveryAddress.value.trim()
  if (!address) {
    checkoutError.value = 'Укажите адрес доставки, чтобы оформить заказ.'
    return
  }

  isCheckingOut.value = true
  try {
    setAddress(address)
    const response = await checkoutOrder({
      address,
      phone: state.user?.phone || '',
      comment: comment.value,
      userId: state.user?.id || 'user-1',
      email: state.userEmail,
      items: cartDetails.value.map((item) => ({
        productId: item.productId,
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
      total: cartTotal.value,
    })
    orderResult.value = response
  } catch (error) {
    checkoutError.value = error?.message || 'Не удалось оформить заказ. Попробуйте ещё раз.'
  } finally {
    isCheckingOut.value = false
  }
}

function finishOrder() {
  orderResult.value = null
  comment.value = ''
  clearCart()
}
</script>

<template>
  <aside class="cart-panel" aria-label="Корзина">
    <template v-if="!orderResult">
      <header class="cart-panel__head">
        <div class="cart-panel__heading">
          <h2 class="cart-panel__title">Корзина</h2>
          <p class="cart-panel__subtitle">
            {{ cartCount }} {{ pluralizeItems(cartCount) }} · {{ formatPrice(cartTotal) }}
          </p>
        </div>
      </header>

      <div v-if="state.address" class="cart-panel__address">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M8 14.2s4.6-4.1 4.6-7.7a4.6 4.6 0 1 0-9.2 0C3.4 10.1 8 14.2 8 14.2Z"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linejoin="round"
          />
          <circle cx="8" cy="6.5" r="1.6" stroke="currentColor" stroke-width="1.6" />
        </svg>
        <span class="cart-panel__address-text">{{ state.address }}</span>
        <button type="button" class="cart-panel__address-change" @click="openModal('address')">
          Изменить
        </button>
      </div>

      <div v-if="cartDetails.length === 0" class="cart-empty">
        <div class="cart-empty__icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 20 20" fill="none">
            <path
              d="M2.5 3h2.2l1.6 9.1a1.5 1.5 0 0 0 1.5 1.2h6.9a1.5 1.5 0 0 0 1.5-1.2L17 6H5.3"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle cx="8" cy="16.5" r="1.3" fill="currentColor" />
            <circle cx="14.5" cy="16.5" r="1.3" fill="currentColor" />
          </svg>
        </div>
        <h3 class="cart-empty__title">Корзина пока пуста</h3>
        <p class="cart-empty__text">Добавьте товары из каталога — они появятся здесь.</p>
        <button type="button" class="cart-empty__link" @click="scrollToCatalog">
          Перейти в каталог
        </button>
      </div>

      <template v-else>
        <TransitionGroup name="cart-item" tag="ul" class="cart-panel__list">
          <li v-for="item in cartDetails" :key="item.productId" class="cart-item">
            <img :src="item.product.image" :alt="item.product.name" class="cart-item__image" />

            <div class="cart-item__body">
              <div class="cart-item__top">
                <span class="cart-item__name">{{ item.product.name }}</span>
                <button
                  type="button"
                  class="cart-item__remove"
                  :aria-label="`Удалить из корзины: ${item.product.name}`"
                  @click="removeFromCart(item.productId)"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path
                      d="M2 2l8 8M10 2l-8 8"
                      stroke="currentColor"
                      stroke-width="1.7"
                      stroke-linecap="round"
                    />
                  </svg>
                </button>
              </div>

              <span class="cart-item__unit">
                {{ item.product.unit }} · {{ formatPrice(item.product.price) }} / шт.
              </span>

              <div class="cart-item__bottom">
                <div class="cart-item__stepper">
                  <button
                    type="button"
                    class="cart-item__stepper-button"
                    :aria-label="`Уменьшить количество: ${item.product.name}`"
                    @click="decrementCartItem(item.productId)"
                  >
                    <svg width="11" height="2" viewBox="0 0 11 2" fill="none" aria-hidden="true">
                      <path d="M1 1h9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                    </svg>
                  </button>
                  <span class="cart-item__quantity">{{ item.quantity }}</span>
                  <button
                    type="button"
                    class="cart-item__stepper-button"
                    :aria-label="`Увеличить количество: ${item.product.name}`"
                    @click="incrementCartItem(item.productId)"
                  >
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
                      <path
                        d="M5.5 1v9M1 5.5h9"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"
                      />
                    </svg>
                  </button>
                </div>

                <span class="cart-item__price">{{ formatPrice(item.total) }}</span>
              </div>
            </div>
          </li>
        </TransitionGroup>

        <footer class="cart-panel__footer">
          <div class="cart-panel__summary-row">
            <span>Товары ({{ cartCount }})</span>
            <span>{{ formatPrice(cartTotal) }}</span>
          </div>
          <div class="cart-panel__summary-row">
            <span>Доставка</span>
            <span class="cart-panel__free">Бесплатно</span>
          </div>
          <div class="cart-panel__total-row">
            <span>Итого</span>
            <span>{{ formatPrice(cartTotal) }}</span>
          </div>

          <label class="cart-panel__field">
            <span class="cart-panel__field-label">Адрес доставки</span>
            <input
              v-model="deliveryAddress"
              class="cart-panel__input"
              type="text"
              name="delivery-address"
              placeholder="Город, улица, дом, квартира"
              autocomplete="street-address"
            />
          </label>

          <label class="cart-panel__field">
            <span class="cart-panel__field-label">Комментарий к заказу</span>
            <textarea
              v-model="comment"
              class="cart-panel__textarea"
              name="order-comment"
              rows="2"
              placeholder="Позвонить у подъезда, домофон и т. п."
            ></textarea>
          </label>

          <p v-if="checkoutError" class="cart-panel__error" role="alert">{{ checkoutError }}</p>

          <button
            type="button"
            class="primary-button cart-panel__continue"
            :disabled="isCheckingOut"
            @click="handleCheckout"
          >
            {{ isCheckingOut ? 'Оформляем…' : 'Оформить заказ' }}
          </button>
          <p v-if="!isAuthorized" class="cart-panel__hint">
            Для оформления заказа войдите или зарегистрируйтесь
          </p>
        </footer>
      </template>
    </template>

    <div v-else class="cart-success">
      <div class="cart-success__icon">
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
          <path
            d="m8 17.5 6 6 12-13"
            stroke="currentColor"
            stroke-width="3.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
      <h2 class="cart-success__title">Заказ оформлен</h2>
      <p class="cart-success__text">
        Мы уже собираем ваш заказ. Курьер приедет по адресу: {{ orderResult.order.address }}
      </p>
      <div class="cart-success__number">
        <span>Номер заказа</span>
        <strong>{{ orderResult.orderId }}</strong>
      </div>
      <ul v-if="orderResult.order.items?.length" class="cart-success__items">
        <li v-for="item in orderResult.order.items" :key="item.id">
          <span>{{ item.name }}</span>
          <strong>{{ item.quantity }} × {{ formatPrice(item.price) }}</strong>
        </li>
      </ul>
      <div class="cart-success__number">
        <span>Статус</span>
        <strong>{{ getOrderStatusLabel(orderResult.order.status) }}</strong>
      </div>
      <div class="cart-success__total">
        <span>Сумма заказа</span>
        <strong>{{ formatPrice(orderResult.order.total) }}</strong>
      </div>
      <button type="button" class="primary-button cart-success__button" @click="finishOrder">
        Отлично
      </button>
    </div>
  </aside>
</template>

<style scoped>
.cart-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-height: calc(100vh - 32px);
  padding: 20px 18px 18px;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 6px 28px rgba(31, 32, 36, 0.08);
}

.cart-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 0 4px;
}

.cart-panel__heading {
  min-width: 0;
}

.cart-panel__title {
  margin: 0;
  color: var(--color-text);
  font-size: 23px;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.035em;
}

.cart-panel__subtitle {
  margin: 6px 0 0;
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 600;
}

.cart-panel__address {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding: 10px 12px;
  color: #555860;
  background: var(--color-control);
  border-radius: 14px;
}

.cart-panel__address svg {
  flex: none;
  color: var(--color-brand);
}

.cart-panel__address-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cart-panel__address-change {
  flex: none;
  padding: 0;
  color: var(--color-brand);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  background: transparent;
  border: 0;
}

.cart-panel__address-change:hover {
  text-decoration: underline;
}

.cart-panel__address-change:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
  border-radius: 6px;
}

.cart-empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 34px 12px;
  text-align: center;
}

.cart-empty__icon {
  display: grid;
  place-items: center;
  width: 62px;
  height: 62px;
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.09);
  border-radius: 50%;
}

.cart-empty__title {
  margin: 15px 0 0;
  color: var(--color-text);
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.cart-empty__text {
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}

.cart-empty__link {
  margin-top: 16px;
  padding: 10px 16px;
  color: var(--color-brand);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  background: rgba(255, 59, 92, 0.09);
  border: 0;
  border-radius: 12px;
  transition: background-color 0.18s ease;
}

.cart-empty__link:hover {
  background: rgba(255, 59, 92, 0.16);
}

.cart-empty__link:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.cart-panel__list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  min-height: 80px;
  padding: 14px 4px 10px;
  margin: 0;
  overflow-y: auto;
  list-style: none;
  scrollbar-width: thin;
  scrollbar-color: #dedee2 transparent;
}

.cart-item {
  display: flex;
  gap: 10px;
  padding: 8px;
  background: #fafafa;
  border-radius: 16px;
}

.cart-item__image {
  flex: none;
  width: 62px;
  height: 62px;
  object-fit: contain;
  user-select: none;
  background: var(--color-surface);
  border-radius: 12px;
}

.cart-item__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.cart-item__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 6px;
}

.cart-item__name {
  display: -webkit-box;
  overflow: hidden;
  color: var(--color-text);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.cart-item__remove {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
  padding: 0;
  color: #a0a2a9;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 50%;
  transition:
    color 0.15s ease,
    background-color 0.15s ease;
}

.cart-item__remove:hover {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.08);
}

.cart-item__remove:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 1px;
}

.cart-item__unit {
  margin-top: 2px;
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 500;
}

.cart-item__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 6px;
}

.cart-item__stepper {
  display: inline-flex;
  align-items: center;
  gap: 1px;
  height: 28px;
  padding: 1px;
  background: var(--color-control);
  border-radius: 99px;
}

.cart-item__stepper-button {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  color: var(--color-text);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 50%;
  transition:
    color 0.15s ease,
    background-color 0.15s ease;
}

.cart-item__stepper-button:hover {
  color: var(--color-brand);
  background: var(--color-surface);
}

.cart-item__stepper-button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 1px;
}

.cart-item__quantity {
  min-width: 20px;
  color: var(--color-text);
  font-size: 12px;
  font-weight: 800;
  text-align: center;
}

.cart-item__price {
  color: var(--color-text);
  font-size: 14px;
  font-weight: 800;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.cart-panel__footer {
  flex: none;
  padding: 14px 4px 0;
  border-top: 1px solid #efeff2;
}

.cart-panel__summary-row,
.cart-panel__total-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: #62656d;
  font-size: 13px;
  font-weight: 600;
}

.cart-panel__summary-row + .cart-panel__summary-row {
  margin-top: 7px;
}

.cart-panel__free {
  color: #1f9d63;
  font-weight: 700;
}

.cart-panel__total-row {
  margin-top: 12px;
  padding-top: 12px;
  color: var(--color-text);
  font-size: 17px;
  font-weight: 800;
  border-top: 1px solid #efeff2;
}

.cart-panel__total-row span:last-child {
  font-size: 21px;
  letter-spacing: -0.03em;
}

.cart-panel__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 12px;
}

.cart-panel__field-label {
  color: #4f5259;
  font-size: 12px;
  font-weight: 700;
}

.cart-panel__input,
.cart-panel__textarea {
  width: 100%;
  padding: 10px 12px;
  color: var(--color-text);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  background: var(--color-control);
  border: 2px solid transparent;
  border-radius: 12px;
  outline: none;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.cart-panel__textarea {
  min-height: 64px;
  resize: vertical;
}

.cart-panel__input:focus,
.cart-panel__textarea:focus {
  background: var(--color-surface);
  border-color: var(--color-brand);
  box-shadow: 0 0 0 4px rgba(255, 59, 92, 0.1);
}

.cart-panel__error {
  margin: 10px 0 0;
  padding: 9px 11px;
  color: #c02648;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.35;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 11px;
}

.cart-panel__continue {
  width: 100%;
  min-height: 52px;
  margin-top: 14px;
  border-radius: 16px;
}

.cart-panel__hint {
  margin: 9px 0 0;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  text-align: center;
}

.cart-success {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 12px;
  text-align: center;
}

.cart-success__icon {
  display: grid;
  place-items: center;
  width: 78px;
  height: 78px;
  color: #1f9d63;
  background: rgba(31, 157, 99, 0.11);
  border-radius: 50%;
}

.cart-success__title {
  margin: 18px 0 0;
  color: var(--color-text);
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.cart-success__text {
  margin: 10px 0 0;
  color: #666970;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.45;
}

.cart-success__number,
.cart-success__items {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding: 12px 14px;
  margin: 10px 0 0;
  list-style: none;
  text-align: left;
  background: #f7f7f8;
  border-radius: 14px;
}

.cart-success__items li {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  color: #666970;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
}

.cart-success__items strong {
  flex: none;
  color: var(--color-text);
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
}

.cart-success__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin-top: 20px;
  padding: 12px 14px;
  color: #666970;
  font-size: 13px;
  font-weight: 600;
  background: #f7f7f8;
  border-radius: 14px;
}

.cart-success__number strong,
.cart-success__total strong {
  color: var(--color-text);
  font-size: 15px;
  font-weight: 800;
}

.cart-success__total {
  margin-top: 8px;
}

.cart-success__button {
  width: 100%;
  margin-top: 18px;
}

.cart-item-enter-active,
.cart-item-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.2s ease;
}

.cart-item-enter-from,
.cart-item-leave-to {
  opacity: 0;
  transform: translateX(10px);
}

.cart-item-leave-active {
  position: absolute;
  width: calc(100% - 8px);
}
</style>
