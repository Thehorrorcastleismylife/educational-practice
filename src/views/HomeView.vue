<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import CategorySidebar from '@/components/catalog/CategorySidebar.vue'
import PriceFilter from '@/components/catalog/PriceFilter.vue'
import ProductCard from '@/components/catalog/ProductCard.vue'
import CartSidebar from '@/components/catalog/CartSidebar.vue'
import ProductModal from '@/components/modals/ProductModal.vue'
import AddressModal from '@/components/modals/AddressModal.vue'
import AuthModal from '@/components/modals/AuthModal.vue'
import { useShopStore } from '@/composables/useShopStore'
import { fetchCatalog } from '@/services/fakeApi'
import { PRICE_LIMITS, formatPrice } from '@/services/catalogData'

const {
  state,
  cartIsVisible,
  cartCount,
  cartTotal,
  hasAddress,
  getCartQuantity,
  addToCart,
  incrementCartItem,
  decrementCartItem,
  openModal,
  closeModal,
  setAddress,
  setUserPhone,
  setSearchQuery,
} = useShopStore()

const categories = ref([])
const products = ref([])
const isLoading = ref(true)

const activeCategoryId = ref(null)
const activeSubcategoryId = ref(null)
const priceRange = ref({ min: PRICE_LIMITS.min, max: PRICE_LIMITS.max })

const activeProduct = ref(null)
const productModalOpen = ref(false)
const isCartDismissed = ref(false)

const activeCategory = computed(
  () => categories.value.find((category) => category.id === activeCategoryId.value) ?? null,
)

const activeSubcategory = computed(
  () =>
    activeCategory.value?.subcategories.find(
      (subcategory) => subcategory.id === activeSubcategoryId.value,
    ) ?? null,
)

function pluralize(count, forms) {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}

const hasSearch = computed(() => Boolean(state.searchQuery.trim()))

const viewMode = computed(() => {
  if (hasSearch.value) return 'products'
  if (!activeCategoryId.value) return 'categories'
  if (!activeSubcategoryId.value) return 'subcategories'
  return 'products'
})

const catalogTitle = computed(() => {
  if (hasSearch.value) return 'Результаты поиска'
  if (viewMode.value === 'categories') return 'Категории'
  if (viewMode.value === 'subcategories') return activeCategory.value?.name ?? 'Категории'
  return activeSubcategory.value?.name ?? activeCategory.value?.name ?? 'Все товары'
})

const filteredProducts = computed(() => {
  const query = state.searchQuery.trim().toLowerCase()
  const { min, max } = priceRange.value

  return products.value.filter((product) => {
    if (activeCategoryId.value && product.categoryId !== activeCategoryId.value) return false
    if (activeSubcategoryId.value && product.subcategoryId !== activeSubcategoryId.value) {
      return false
    }
    if (product.price < min || product.price > max) return false
    if (query && !product.name.toLowerCase().includes(query)) return false

    return true
  })
})

const productsCountLabel = computed(
  () => formatProductCount(filteredProducts.value.length),
)

const catalogCountLabel = computed(() => {
  if (viewMode.value === 'categories') {
    const count = categories.value.length
    return `${count} ${pluralize(count, ['категория', 'категории', 'категорий'])}`
  }

  if (viewMode.value === 'subcategories') {
    const count = activeCategory.value?.subcategories.length ?? 0
    return `${count} ${pluralize(count, ['подкатегория', 'подкатегории', 'подкатегорий'])}`
  }

  return productsCountLabel.value
})

const backLabel = computed(() =>
  activeSubcategoryId.value ? 'К подкатегориям' : 'Все категории',
)

const isFilterActive = computed(
  () =>
    Boolean(activeCategoryId.value) ||
    hasSearch.value ||
    priceRange.value.min > PRICE_LIMITS.min ||
    priceRange.value.max < PRICE_LIMITS.max,
)

const showCart = computed(() => cartIsVisible.value && !isCartDismissed.value)

watch(cartCount, () => {
  if (cartIsVisible.value) {
    isCartDismissed.value = false
  }
})

watch(cartIsVisible, (visible) => {
  if (!visible) {
    isCartDismissed.value = false
  }
})

onMounted(async () => {
  try {
    const response = await fetchCatalog()
    categories.value = response.categories
    products.value = response.products
  } finally {
    isLoading.value = false
  }
})

function selectCategory(category) {
  activeCategoryId.value = category.id
  activeSubcategoryId.value = null
}

function selectSubcategory(subcategoryId) {
  activeSubcategoryId.value = subcategoryId
}

function selectSubcategoryFromCategory(category, subcategory) {
  activeCategoryId.value = category.id
  activeSubcategoryId.value = subcategory.id
}

function resetCategory() {
  activeCategoryId.value = null
  activeSubcategoryId.value = null
}

function handleBack() {
  if (activeSubcategoryId.value) {
    activeSubcategoryId.value = null
    return
  }

  resetCategory()
}

function formatProductCount(count) {
  return `${count} ${pluralize(count, ['товар', 'товара', 'товаров'])}`
}

function getSubcategoryProductCount(subcategoryId) {
  return products.value.filter((product) => product.subcategoryId === subcategoryId).length
}

function resetFilters() {
  resetCategory()
  priceRange.value = { min: PRICE_LIMITS.min, max: PRICE_LIMITS.max }
  setSearchQuery('')
}

function openAddressIfNeeded() {
  if (!hasAddress.value) {
    openModal('address')
  }
}

function handleAddProduct(productId, quantity = 1) {
  addToCart(productId, quantity)
  openAddressIfNeeded()
}

function handleOpenProduct(product) {
  activeProduct.value = product
  productModalOpen.value = true
}

function handleCloseProduct() {
  productModalOpen.value = false
}

async function handleProductModalAdd({ productId, quantity }) {
  addToCart(productId, quantity)
  productModalOpen.value = false
  await nextTick()
  openAddressIfNeeded()
}

function handleAddressSave(address) {
  setAddress(address)
  closeModal()
}

function handleAuthSubmit(phone) {
  setUserPhone(phone)
  closeModal()
}
</script>

<template>
  <div class="home-view">
    <AppHeader />

    <main class="home-view__content">
      <h1 class="visually-hidden">Вкусность Маркет — доставка продуктов</h1>

      <div class="catalog-shell">
        <div class="catalog-layout" :class="{ 'catalog-layout--with-cart': showCart }">
          <aside class="catalog-sidebar">
            <CategorySidebar
              v-if="!isLoading"
              :categories="categories"
              :active-category-id="activeCategoryId"
              :active-subcategory-id="activeSubcategoryId"
              @select-category="selectCategory"
              @select-subcategory="selectSubcategory"
              @reset="resetCategory"
            />
            <div v-else class="category-skeleton" aria-hidden="true">
              <span class="category-skeleton__title"></span>
              <span v-for="n in 7" :key="n" class="category-skeleton__row"></span>
            </div>
          </aside>

          <section class="catalog-main" aria-labelledby="catalog-title">
            <div class="catalog-main__head">
              <div class="catalog-main__heading">
                <button
                  v-if="viewMode !== 'categories' && !hasSearch"
                  type="button"
                  class="catalog-main__back"
                  @click="handleBack"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path
                      d="M8.5 2.5 4 7l4.5 4.5"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  {{ backLabel }}
                </button>
                <span
                  v-if="activeCategory && viewMode === 'products' && !hasSearch"
                  class="catalog-main__eyebrow"
                >
                  {{ activeCategory.name }}
                </span>
                <h2 id="catalog-title" class="catalog-main__title">{{ catalogTitle }}</h2>
                <p class="catalog-main__count">{{ catalogCountLabel }}</p>
              </div>
            </div>

            <div v-if="viewMode === 'products'" class="catalog-toolbar">
              <PriceFilter v-model="priceRange" :limits="PRICE_LIMITS" />
              <button
                v-if="isFilterActive"
                type="button"
                class="catalog-toolbar__reset"
                @click="resetFilters"
              >
                Сбросить фильтры
              </button>
            </div>

            <div v-if="isLoading" class="taxonomy-grid" aria-hidden="true">
              <div v-for="n in 10" :key="n" class="taxonomy-skeleton">
                <div class="taxonomy-skeleton__image"></div>
                <div class="taxonomy-skeleton__line"></div>
              </div>
            </div>

            <div v-else-if="viewMode === 'categories'" class="category-sections">
              <section
                v-for="category in categories"
                :key="category.id"
                class="category-section"
              >
                <h3 class="category-section__title">{{ category.name }}</h3>
                <div class="taxonomy-grid taxonomy-grid--nested">
                  <button
                    v-for="subcategory in category.subcategories"
                    :key="subcategory.id"
                    type="button"
                    class="taxonomy-card"
                    @click="selectSubcategoryFromCategory(category, subcategory)"
                  >
                    <span class="taxonomy-card__media">
                      <img
                        :src="category.image"
                        :alt="subcategory.name"
                        class="taxonomy-card__image"
                      />
                    </span>
                    <span class="taxonomy-card__name">{{ subcategory.name }}</span>
                    <span class="taxonomy-card__hint">
                      {{ formatProductCount(getSubcategoryProductCount(subcategory.id)) }}
                    </span>
                  </button>
                </div>
              </section>
            </div>

            <div
              v-else-if="viewMode === 'subcategories' && activeCategory"
              class="taxonomy-grid"
            >
              <button
                v-for="subcategory in activeCategory.subcategories"
                :key="subcategory.id"
                type="button"
                class="taxonomy-card"
                @click="selectSubcategory(subcategory.id)"
              >
                <span class="taxonomy-card__media">
                  <img
                    :src="activeCategory.image"
                    :alt="subcategory.name"
                    class="taxonomy-card__image"
                  />
                </span>
                <span class="taxonomy-card__name">{{ subcategory.name }}</span>
                <span class="taxonomy-card__hint">
                  {{ formatProductCount(getSubcategoryProductCount(subcategory.id)) }}
                </span>
              </button>
            </div>

            <div
              v-else-if="viewMode === 'products' && filteredProducts.length > 0"
              class="product-grid"
            >
              <ProductCard
                v-for="product in filteredProducts"
                :key="product.id"
                :product="product"
                :quantity="getCartQuantity(product.id)"
                @open="handleOpenProduct"
                @add="handleAddProduct"
                @increment="incrementCartItem"
                @decrement="decrementCartItem"
              />
            </div>

            <div v-else class="catalog-empty">
              <div class="catalog-empty__icon">
                <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
                  <circle cx="13" cy="13" r="8" stroke="currentColor" stroke-width="2.2" />
                  <path
                    d="m19.5 19.5 5 5"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                  />
                  <path
                    d="M10 13h6"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                  />
                </svg>
              </div>
              <h3 class="catalog-empty__title">Ничего не найдено</h3>
              <p class="catalog-empty__text">
                Попробуйте изменить категорию, поисковый запрос или диапазон цены.
              </p>
              <button type="button" class="catalog-empty__button" @click="resetFilters">
                Сбросить фильтры
              </button>
            </div>
          </section>

          <Transition name="cart-slide">
            <aside v-if="showCart" class="catalog-cart">
              <CartSidebar @close="isCartDismissed = true" />
            </aside>
          </Transition>
        </div>
      </div>
    </main>

    <Transition name="fade">
      <div
        v-if="showCart"
        class="cart-backdrop"
        aria-hidden="true"
        @click="isCartDismissed = true"
      ></div>
    </Transition>

    <Transition name="fade">
      <button
        v-if="cartIsVisible && isCartDismissed"
        type="button"
        class="cart-fab"
        @click="isCartDismissed = false"
      >
        <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M2.5 3h2.2l1.6 9.1a1.5 1.5 0 0 0 1.5 1.2h6.9a1.5 1.5 0 0 0 1.5-1.2L17 6H5.3"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle cx="8" cy="16.5" r="1.3" fill="currentColor" />
          <circle cx="14.5" cy="16.5" r="1.3" fill="currentColor" />
        </svg>
        <span>Корзина · {{ cartCount }}</span>
        <strong>{{ formatPrice(cartTotal) }}</strong>
      </button>
    </Transition>

    <ProductModal
      :open="productModalOpen"
      :product="activeProduct"
      :cart-quantity="activeProduct ? getCartQuantity(activeProduct.id) : 0"
      @close="handleCloseProduct"
      @add="handleProductModalAdd"
    />

    <AddressModal
      :open="state.activeModal === 'address'"
      :initial-address="state.address"
      @close="closeModal"
      @save="handleAddressSave"
    />

    <AuthModal
      :open="state.activeModal === 'auth'"
      :initial-phone="state.userPhone"
      @close="closeModal"
      @submit="handleAuthSubmit"
    />
  </div>
</template>

<style scoped>
.home-view {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--color-background);
}

.home-view__content {
  flex: 1;
}

.catalog-shell {
  width: 100%;
  max-width: 1872px;
  padding: 6px 24px 40px;
  margin: 0 auto;
}

.catalog-layout {
  display: grid;
  grid-template-columns: 252px minmax(0, 1fr);
  gap: 22px;
  align-items: start;
}

.catalog-layout--with-cart {
  grid-template-columns: 252px minmax(0, 1fr) 380px;
}

.catalog-sidebar {
  position: sticky;
  top: 16px;
  min-width: 0;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #dedee2 transparent;
  border-radius: 24px;
}

.catalog-main {
  min-width: 0;
  padding: 24px 24px 28px;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.04);
}

.catalog-main__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 0 2px;
}

.catalog-main__heading {
  min-width: 0;
}

.catalog-main__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px 6px 8px;
  margin: 0 0 10px -8px;
  color: #6a6d75;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 10px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.catalog-main__back:hover {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.07);
}

.catalog-main__back:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.catalog-main__back svg {
  flex: none;
}

.catalog-main__eyebrow {
  display: block;
  margin-bottom: 5px;
  color: var(--color-brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.catalog-main__title {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(26px, 2.2vw, 34px);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.04em;
}

.catalog-main__count {
  margin: 7px 0 0;
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 600;
}

.catalog-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
}

.catalog-toolbar__reset {
  padding: 8px 10px;
  color: #73767e;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 10px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.catalog-toolbar__reset:hover {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.07);
}

.catalog-toolbar__reset:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.category-sections {
  display: flex;
  flex-direction: column;
  gap: 28px;
  margin-top: 18px;
}

.category-section {
  min-width: 0;
}

.category-section__title {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(19px, 1.6vw, 24px);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.taxonomy-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 16px;
  margin-top: 18px;
}

.taxonomy-grid.taxonomy-grid--nested {
  margin-top: 12px;
}

.taxonomy-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 10px 13px;
  text-align: left;
  cursor: pointer;
  background: #f7f7f8;
  border: 0;
  border-radius: 20px;
  transition:
    background-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.taxonomy-card:hover {
  background: #f2f2f4;
  box-shadow: 0 12px 26px rgba(31, 32, 36, 0.09);
  transform: translateY(-2px);
}

.taxonomy-card:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.32);
  outline-offset: 2px;
}

.taxonomy-card__media {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: var(--color-surface);
  border-radius: 14px;
}

.taxonomy-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  user-select: none;
  transition: transform 0.25s ease;
}

.taxonomy-card:hover .taxonomy-card__image {
  transform: scale(1.035);
}

.taxonomy-card__name {
  padding: 4px 2px 0;
  color: var(--color-text);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
}

.taxonomy-card__hint {
  padding: 0 2px;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
  gap: 16px;
  margin-top: 18px;
}

.catalog-cart {
  position: sticky;
  top: 16px;
  min-width: 0;
}

.catalog-cart :deep(.cart-panel) {
  max-height: calc(100vh - 32px);
}

.catalog-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 58px 24px;
  margin-top: 18px;
  text-align: center;
  background: #f7f7f8;
  border-radius: 24px;
}

.catalog-empty__icon {
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.09);
  border-radius: 50%;
}

.catalog-empty__title {
  margin: 18px 0 0;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.catalog-empty__text {
  max-width: 360px;
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.45;
}

.catalog-empty__button {
  margin-top: 18px;
  padding: 11px 18px;
  color: var(--color-brand);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  background: rgba(255, 59, 92, 0.09);
  border: 0;
  border-radius: 13px;
  transition: background-color 0.18s ease;
}

.catalog-empty__button:hover {
  background: rgba(255, 59, 92, 0.16);
}

.catalog-empty__button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.category-skeleton {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 14px;
  background: var(--color-surface);
  border-radius: 24px;
}

.category-skeleton__title,
.category-skeleton__row {
  background: linear-gradient(90deg, #f1f1f3 25%, #e6e6e9 37%, #f1f1f3 63%);
  background-size: 400% 100%;
  border-radius: 10px;
  animation: shimmer 1.3s ease infinite;
}

.category-skeleton__title {
  width: 45%;
  height: 20px;
  margin: 0 6px 8px;
}

.category-skeleton__row {
  width: 100%;
  height: 42px;
  border-radius: 13px;
}

.taxonomy-skeleton {
  padding: 10px 10px 13px;
  background: #f7f7f8;
  border-radius: 20px;
}

.taxonomy-skeleton__image,
.taxonomy-skeleton__line {
  background: linear-gradient(90deg, #ebebee 25%, #e1e1e5 37%, #ebebee 63%);
  background-size: 400% 100%;
  animation: shimmer 1.3s ease infinite;
}

.taxonomy-skeleton__image {
  width: 100%;
  aspect-ratio: 3 / 4;
  border-radius: 14px;
}

.taxonomy-skeleton__line {
  width: 64%;
  height: 14px;
  margin-top: 10px;
  border-radius: 6px;
}

@keyframes shimmer {
  0% {
    background-position: 100% 0;
  }

  100% {
    background-position: 0 0;
  }
}

.cart-backdrop {
  display: none;
}

.cart-fab {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 55;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 54px;
  padding: 0 18px;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  background: var(--color-brand);
  border: 0;
  border-radius: 17px;
  box-shadow: 0 12px 28px rgba(255, 59, 92, 0.34);
}

.cart-fab strong {
  font-size: 15px;
  font-weight: 800;
}

.cart-fab:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.34);
  outline-offset: 3px;
}

.cart-slide-enter-active,
.cart-slide-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.cart-slide-enter-from,
.cart-slide-leave-to {
  opacity: 0;
  transform: translateX(24px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 1279px) {
  .catalog-shell {
    padding: 6px 18px 32px;
  }

  .catalog-layout {
    grid-template-columns: 224px minmax(0, 1fr);
    gap: 16px;
  }

  .catalog-layout--with-cart {
    grid-template-columns: 224px minmax(0, 1fr) 330px;
    gap: 16px;
  }

  .taxonomy-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 14px;
  }

  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 14px;
  }
}

@media (max-width: 1023px) {
  .catalog-layout,
  .catalog-layout--with-cart {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }

  .catalog-sidebar {
    position: static;
    max-height: none;
    overflow: visible;
  }

  .catalog-cart {
    position: fixed;
    top: 12px;
    right: 0;
    bottom: 12px;
    z-index: 60;
    width: min(420px, calc(100vw - 28px));
  }

  .catalog-cart :deep(.cart-panel) {
    height: 100%;
    max-height: none;
  }

  .cart-backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: block;
    background: rgba(24, 25, 29, 0.44);
    backdrop-filter: blur(2px);
  }

  .catalog-cart.cart-slide-enter-from,
  .catalog-cart.cart-slide-leave-to {
    transform: translateX(100%);
  }
}

@media (max-width: 760px) {
  .catalog-shell {
    padding: 2px 12px 28px;
  }

  .catalog-main {
    padding: 16px 14px 18px;
    border-radius: 22px;
  }

  .catalog-main__head {
    padding: 0 2px;
  }

  .catalog-main__title {
    font-size: 25px;
  }

  .catalog-toolbar {
    margin-top: 12px;
  }

  .taxonomy-grid {
    grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
    gap: 10px;
    margin-top: 14px;
  }

  .taxonomy-card {
    padding: 8px 8px 11px;
    border-radius: 17px;
  }

  .taxonomy-card__media {
    border-radius: 12px;
  }

  .taxonomy-card__name {
    font-size: 14px;
  }

  .taxonomy-skeleton {
    padding: 8px 8px 11px;
    border-radius: 17px;
  }

  .taxonomy-skeleton__image {
    border-radius: 12px;
  }

  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(146px, 1fr));
    gap: 10px;
    margin-top: 14px;
  }

  .catalog-cart {
    top: 8px;
    bottom: 8px;
    width: min(420px, calc(100vw - 20px));
  }

  .cart-fab {
    right: 12px;
    bottom: 12px;
  }
}
</style>
