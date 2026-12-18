<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import AdminProductFormModal from '@/components/admin/AdminProductFormModal.vue'
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminProducts,
  updateAdminProduct,
} from '@/services/fakeApi'
import { formatPrice } from '@/services/catalogData'

const products = ref([])
const isLoading = ref(true)
const loadError = ref('')
const searchQuery = ref('')
const statusFilter = ref('all')

const formOpen = ref(false)
const editingProduct = ref(null)
const formError = ref('')
const isSaving = ref(false)

const deleteTarget = ref(null)
const deleteError = ref('')
const isDeleting = ref(false)

const successMessage = ref('')
let successTimer = null

const activeCount = computed(() => products.value.filter((product) => product.active).length)
const outOfStockCount = computed(() => products.value.filter((product) => !product.active).length)

const filteredProducts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return products.value.filter((product) => {
    if (query && !product.name.toLowerCase().includes(query)) return false
    if (statusFilter.value === 'active' && !product.active) return false
    if (statusFilter.value === 'inactive' && product.active) return false
    return true
  })
})

async function loadProducts() {
  isLoading.value = true
  loadError.value = ''

  try {
    const response = await fetchAdminProducts()
    products.value = response.products.map((product) => ({ ...product }))
  } catch {
    loadError.value = 'Не удалось загрузить товары. Попробуйте ещё раз.'
  } finally {
    isLoading.value = false
  }
}

function showSuccess(message) {
  successMessage.value = message
  if (successTimer) clearTimeout(successTimer)
  successTimer = setTimeout(() => {
    successMessage.value = ''
  }, 4000)
}

function openCreate() {
  editingProduct.value = null
  formError.value = ''
  formOpen.value = true
}

function openEdit(product) {
  editingProduct.value = product
  formError.value = ''
  formOpen.value = true
}

function closeForm() {
  if (!isSaving.value) {
    formOpen.value = false
    editingProduct.value = null
    formError.value = ''
  }
}

async function handleSave(payload) {
  if (isSaving.value) return

  isSaving.value = true
  formError.value = ''
  try {
    if (editingProduct.value) {
      const response = await updateAdminProduct(editingProduct.value.id, payload)
      const index = products.value.findIndex((item) => item.id === response.product.id)
      if (index !== -1) products.value[index] = { ...response.product }
      showSuccess('Товар обновлён')
    } else {
      const response = await createAdminProduct(payload)
      products.value = [response.product, ...products.value]
      showSuccess('Товар добавлен')
    }
    formOpen.value = false
    editingProduct.value = null
  } catch (error) {
    formError.value = error?.message || 'Не удалось сохранить товар.'
  } finally {
    isSaving.value = false
  }
}

function openDelete(product) {
  deleteTarget.value = product
  deleteError.value = ''
}

function closeDelete() {
  if (!isDeleting.value) {
    deleteTarget.value = null
    deleteError.value = ''
  }
}

async function confirmDelete() {
  if (!deleteTarget.value || isDeleting.value) return

  isDeleting.value = true
  deleteError.value = ''
  try {
    await deleteAdminProduct(deleteTarget.value.id)
    products.value = products.value.filter((item) => item.id !== deleteTarget.value.id)
    deleteTarget.value = null
    showSuccess('Товар удалён')
  } catch (error) {
    deleteError.value = error?.message || 'Не удалось удалить товар.'
  } finally {
    isDeleting.value = false
  }
}

onMounted(loadProducts)
onBeforeUnmount(() => {
  if (successTimer) clearTimeout(successTimer)
})
</script>

<template>
  <div class="admin-products">
    <section class="admin-panel">
      <div class="admin-panel__head">
        <div>
          <p class="admin-panel__eyebrow">Товары</p>
          <h1 class="admin-panel__title">Управление товарами</h1>
          <p class="admin-panel__subtitle">
            Поиск, добавление, редактирование и удаление товаров каталога
          </p>
        </div>
        <button type="button" class="primary-button admin-panel__add" @click="openCreate">
          + Добавить товар
        </button>
      </div>

      <p v-if="successMessage" class="admin-products__success" role="status">
        {{ successMessage }}
      </p>

      <div class="admin-products__toolbar">
        <label class="admin-products__search">
          <span class="visually-hidden">Поиск по товарам</span>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="5.2" stroke="currentColor" stroke-width="1.8" />
            <path d="m12 12 3.5 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          <input
            v-model="searchQuery"
            class="admin-products__search-input"
            type="search"
            name="admin-product-search"
            placeholder="Поиск по названию товара"
          />
        </label>

        <div class="admin-products__filters" role="tablist" aria-label="Фильтр по активности">
          <button
            type="button"
            class="admin-products__filter"
            :class="{ 'admin-products__filter--active': statusFilter === 'all' }"
            role="tab"
            :aria-selected="statusFilter === 'all'"
            @click="statusFilter = 'all'"
          >
            Все <span>{{ products.length }}</span>
          </button>
          <button
            type="button"
            class="admin-products__filter"
            :class="{ 'admin-products__filter--active': statusFilter === 'active' }"
            role="tab"
            :aria-selected="statusFilter === 'active'"
            @click="statusFilter = 'active'"
          >
            В наличии <span>{{ activeCount }}</span>
          </button>
          <button
            type="button"
            class="admin-products__filter"
            :class="{ 'admin-products__filter--active': statusFilter === 'inactive' }"
            role="tab"
            :aria-selected="statusFilter === 'inactive'"
            @click="statusFilter = 'inactive'"
          >
            Нет на складе <span>{{ outOfStockCount }}</span>
          </button>
        </div>
      </div>

      <div v-if="isLoading" class="admin-products__skeleton" aria-label="Загружаем товары">
        <div v-for="n in 6" :key="n" class="admin-products__skeleton-row">
          <span class="admin-products__skeleton-image"></span>
          <span class="admin-products__skeleton-line"></span>
          <span class="admin-products__skeleton-line admin-products__skeleton-line--short"></span>
        </div>
      </div>

      <div v-else-if="loadError" class="admin-error" role="alert">
        <div class="admin-error__icon" aria-hidden="true">!</div>
        <h2 class="admin-error__title">Товары недоступны</h2>
        <p class="admin-error__text">{{ loadError }}</p>
        <button type="button" class="primary-button admin-error__button" @click="loadProducts">
          Повторить
        </button>
      </div>

      <div v-else-if="filteredProducts.length === 0" class="admin-empty">
        <div class="admin-empty__icon" aria-hidden="true">▦</div>
        <h2 class="admin-empty__title">Товары не найдены</h2>
        <p class="admin-empty__text">
          {{
            searchQuery.trim()
              ? 'Попробуйте изменить поисковый запрос.'
              : 'В этом разделе пока нет товаров.'
          }}
        </p>
        <button
          v-if="searchQuery.trim()"
          type="button"
          class="admin-empty__reset"
          @click="searchQuery = ''"
        >
          Сбросить поиск
        </button>
      </div>

      <div v-else class="admin-products__table" role="table" aria-label="Список товаров">
        <div class="admin-products__row admin-products__row--head" role="row">
          <span role="columnheader">Товар</span>
          <span role="columnheader">Цена</span>
          <span role="columnheader">Статус</span>
          <span role="columnheader">Действия</span>
        </div>

        <article
          v-for="product in filteredProducts"
          :key="product.id"
          class="admin-products__row"
          role="row"
        >
          <div class="admin-products__product" role="cell">
            <div class="admin-products__image-wrap">
              <img
                v-if="product.image"
                :src="product.image"
                :alt="product.name"
                class="admin-products__image"
              />
              <span v-else class="admin-products__image-placeholder" aria-hidden="true">▦</span>
            </div>
            <div class="admin-products__product-info">
              <strong class="admin-products__name">{{ product.name }}</strong>
              <span class="admin-products__unit">{{ product.unit }}</span>
            </div>
          </div>

          <div class="admin-products__cell" role="cell" data-label="Цена">
            <strong class="admin-products__price">{{ formatPrice(product.price) }}</strong>
          </div>

          <div class="admin-products__cell" role="cell" data-label="Статус">
            <span
              class="admin-products__status"
              :class="{ 'admin-products__status--off': !product.active }"
            >
              {{ product.active ? 'В наличии' : 'Нет на складе' }}
            </span>
          </div>

          <div class="admin-products__actions" role="cell">
            <button
              type="button"
              class="admin-products__action"
              :aria-label="`Редактировать товар: ${product.name}`"
              @click="openEdit(product)"
            >
              Изменить
            </button>
            <button
              type="button"
              class="admin-products__action admin-products__action--danger"
              :aria-label="`Удалить товар: ${product.name}`"
              @click="openDelete(product)"
            >
              Удалить
            </button>
          </div>
        </article>
      </div>
    </section>

    <AdminProductFormModal
      :open="formOpen"
      :product="editingProduct"
      :is-submitting="isSaving"
      :error-message="formError"
      @close="closeForm"
      @save="handleSave"
    />

    <BaseModal
      :open="Boolean(deleteTarget)"
      title="Удалить товар?"
      :description="deleteTarget ? `Товар «${deleteTarget.name}» будет удалён из каталога.` : ''"
      @close="closeDelete"
    >
      <div class="delete-confirm">
        <p v-if="deleteError" class="delete-confirm__error" role="alert">{{ deleteError }}</p>
        <div class="delete-confirm__actions">
          <button
            type="button"
            class="delete-confirm__cancel"
            :disabled="isDeleting"
            @click="closeDelete"
          >
            Отмена
          </button>
          <button
            type="button"
            class="delete-confirm__confirm"
            :disabled="isDeleting"
            @click="confirmDelete"
          >
            {{ isDeleting ? 'Удаляем…' : 'Удалить' }}
          </button>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<style scoped>
.admin-panel {
  padding: 26px 24px 24px;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.05);
}

.admin-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.admin-panel__eyebrow {
  margin: 0 0 5px;
  color: var(--color-brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.admin-panel__title {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(25px, 2.4vw, 34px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.045em;
}

.admin-panel__subtitle {
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}

.admin-panel__add {
  flex: none;
  min-height: 48px;
  padding: 0 18px;
  font-size: 14px;
  white-space: nowrap;
  border-radius: 14px;
}

.admin-products__success {
  margin: 16px 0 0;
  padding: 11px 14px;
  color: #1f7a4f;
  font-size: 13px;
  font-weight: 700;
  background: rgba(31, 157, 99, 0.1);
  border-radius: 13px;
}

.admin-products__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 18px;
}

.admin-products__search {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  max-width: 420px;
}

.admin-products__search svg {
  position: absolute;
  left: 15px;
  color: var(--color-muted);
  pointer-events: none;
}

.admin-products__search-input {
  width: 100%;
  height: 44px;
  padding: 0 16px 0 44px;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 500;
  background: var(--color-control);
  border: 2px solid transparent;
  border-radius: 14px;
  outline: none;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.admin-products__search-input:focus {
  background: var(--color-surface);
  border-color: var(--color-brand);
  box-shadow: 0 0 0 4px rgba(255, 59, 92, 0.1);
}

.admin-products__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.admin-products__filter {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 0 12px;
  color: #5f626a;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  background: var(--color-control);
  border: 0;
  border-radius: 99px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.admin-products__filter:hover {
  color: var(--color-text);
}

.admin-products__filter--active {
  color: #ffffff;
  background: var(--color-brand);
}

.admin-products__filter span {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  font-size: 11px;
  font-weight: 800;
  background: rgba(31, 32, 36, 0.08);
  border-radius: 99px;
}

.admin-products__filter--active span {
  background: rgba(255, 255, 255, 0.24);
}

.admin-products__filter:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.admin-products__table {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 18px;
}

.admin-products__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 110px 130px auto;
  gap: 14px;
  align-items: center;
  padding: 12px 16px;
  background: #f7f7f8;
  border-radius: 16px;
}

.admin-products__row--head {
  padding: 0 16px;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 700;
  background: transparent;
}

.admin-products__product {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.admin-products__image-wrap {
  display: grid;
  flex: none;
  place-items: center;
  width: 52px;
  height: 52px;
  overflow: hidden;
  background: var(--color-surface);
  border-radius: 12px;
}

.admin-products__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.admin-products__image-placeholder {
  color: var(--color-muted);
  font-size: 20px;
}

.admin-products__product-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.admin-products__name {
  overflow: hidden;
  color: var(--color-text);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.3;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.admin-products__unit {
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 500;
}

.admin-products__cell {
  min-width: 0;
}

.admin-products__price {
  color: var(--color-text);
  font-size: 14px;
  font-weight: 800;
  white-space: nowrap;
}

.admin-products__status {
  display: inline-flex;
  padding: 5px 10px;
  color: #1f9d63;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
  background: rgba(31, 157, 99, 0.1);
  border-radius: 9px;
}

.admin-products__status--off {
  color: #c02648;
  background: rgba(192, 38, 72, 0.1);
}

.admin-products__actions {
  display: flex;
  justify-content: flex-end;
  gap: 7px;
}

.admin-products__action {
  min-height: 36px;
  padding: 0 12px;
  color: var(--color-text);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  background: var(--color-surface);
  border: 1.5px solid transparent;
  border-radius: 10px;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease;
}

.admin-products__action:hover {
  border-color: rgba(31, 32, 36, 0.12);
}

.admin-products__action--danger {
  color: #c02648;
  background: rgba(192, 38, 72, 0.07);
}

.admin-products__action--danger:hover {
  background: rgba(192, 38, 72, 0.14);
  border-color: transparent;
}

.admin-products__action:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.admin-products__skeleton {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 18px;
}

.admin-products__skeleton-row {
  display: grid;
  grid-template-columns: 52px 1fr 120px;
  gap: 14px;
  align-items: center;
  padding: 12px 16px;
  background: #f7f7f8;
  border-radius: 16px;
}

.admin-products__skeleton-image,
.admin-products__skeleton-line {
  background: linear-gradient(90deg, #ededf0 25%, #e1e1e5 37%, #ededf0 63%);
  background-size: 400% 100%;
  animation: admin-products-shimmer 1.3s ease infinite;
}

.admin-products__skeleton-image {
  width: 52px;
  height: 52px;
  border-radius: 12px;
}

.admin-products__skeleton-line {
  height: 14px;
  border-radius: 7px;
}

.admin-products__skeleton-line--short {
  width: 60%;
}

@keyframes admin-products-shimmer {
  0% {
    background-position: 100% 0;
  }

  100% {
    background-position: 0 0;
  }
}

.admin-error,
.admin-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 42px 16px 16px;
  text-align: center;
}

.admin-error__icon,
.admin-empty__icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  color: var(--color-brand);
  font-size: 24px;
  font-weight: 900;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 50%;
}

.admin-error__title,
.admin-empty__title {
  margin: 14px 0 0;
  font-size: 21px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.admin-error__text,
.admin-empty__text {
  margin: 7px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
}

.admin-error__button,
.admin-empty__reset {
  margin-top: 16px;
  min-height: 46px;
  padding: 0 20px;
  border-radius: 13px;
}

.admin-empty__reset {
  color: var(--color-brand);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  background: rgba(255, 59, 92, 0.09);
  border: 0;
}

.delete-confirm {
  margin-top: 22px;
}

.delete-confirm__error {
  margin: 0 0 12px;
  padding: 10px 13px;
  color: #c02648;
  font-size: 13px;
  font-weight: 600;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 12px;
}

.delete-confirm__actions {
  display: flex;
  gap: 10px;
}

.delete-confirm__cancel,
.delete-confirm__confirm {
  flex: 1;
  min-height: 52px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  border: 0;
  border-radius: 15px;
}

.delete-confirm__cancel {
  color: var(--color-text);
  background: var(--color-control);
}

.delete-confirm__cancel:hover:not(:disabled) {
  background: var(--color-control-hover);
}

.delete-confirm__confirm {
  color: #ffffff;
  background: #c02648;
}

.delete-confirm__confirm:hover:not(:disabled) {
  background: #a81d3b;
}

.delete-confirm__cancel:disabled,
.delete-confirm__confirm:disabled {
  cursor: wait;
  opacity: 0.6;
}

.delete-confirm__cancel:focus-visible,
.delete-confirm__confirm:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

@media (max-width: 1080px) {
  .admin-products__toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .admin-products__search {
    max-width: none;
  }

  .admin-products__row {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .admin-products__row--head {
    display: none;
  }

  .admin-products__cell[data-label]::before {
    content: attr(data-label);
    display: block;
    margin-bottom: 3px;
    color: var(--color-muted);
    font-size: 11px;
    font-weight: 700;
  }

  .admin-products__cell[data-label='Цена'] {
    grid-column: 1 / 2;
  }

  .admin-products__cell[data-label='Статус'] {
    grid-column: 1 / 2;
  }

  .admin-products__actions {
    grid-column: 2 / 3;
    grid-row: 1 / 3;
    align-items: flex-end;
    flex-direction: column;
  }
}

@media (max-width: 680px) {
  .admin-panel {
    padding: 18px 14px;
    border-radius: 22px;
  }

  .admin-panel__head {
    flex-wrap: wrap;
  }

  .admin-panel__add {
    width: 100%;
  }

  .admin-products__row {
    grid-template-columns: minmax(0, 1fr);
    padding: 14px;
  }

  .admin-products__cell[data-label='Цена'],
  .admin-products__cell[data-label='Статус'],
  .admin-products__actions {
    grid-column: 1 / -1;
    grid-row: auto;
  }

  .admin-products__actions {
    align-items: stretch;
    flex-direction: row;
  }

  .admin-products__action {
    flex: 1;
  }
}
</style>
