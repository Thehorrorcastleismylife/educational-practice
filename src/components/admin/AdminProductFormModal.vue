<script setup>
import { computed, reactive, ref, watch } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { formatPrice } from '@/services/catalogData'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  product: {
    type: Object,
    default: null,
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

const emit = defineEmits(['close', 'save'])

const form = reactive({
  name: '',
  description: '',
  price: '',
  active: true,
  image: '',
})

const errors = reactive({
  name: '',
  price: '',
  image: '',
})

const fileInput = ref(null)

const isEditing = computed(() => Boolean(props.product))
const modalTitle = computed(() =>
  isEditing.value ? 'Редактирование товара' : 'Добавление товара',
)
const modalDescription = computed(() =>
  isEditing.value
    ? 'Измените данные товара и сохраните изменения.'
    : 'Заполните карточку нового товара. Поля со звёздочкой обязательны.',
)

watch(
  () => [props.open, props.product?.id],
  ([isOpen]) => {
    if (!isOpen) return

    form.name = props.product?.name ?? ''
    form.description = props.product?.description ?? ''
    form.price = props.product?.price !== undefined ? String(props.product.price) : ''
    form.active = props.product ? Boolean(props.product.active) : true
    form.image = props.product?.image ?? ''
    clearErrors()
    if (fileInput.value) fileInput.value.value = ''
  },
)

function clearErrors() {
  errors.name = ''
  errors.price = ''
  errors.image = ''
}

function handleClose() {
  if (!props.isSubmitting) {
    emit('close')
  }
}

function handleFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    form.image = String(reader.result || '')
    errors.image = ''
  }
  reader.readAsDataURL(file)
}

function validate() {
  clearErrors()
  let isValid = true

  if (!form.name.trim()) {
    errors.name = 'Укажите название товара'
    isValid = false
  }

  const price = Number(form.price)
  if (form.price === '' || Number.isNaN(price)) {
    errors.price = 'Укажите цену товара'
    isValid = false
  } else if (price <= 0) {
    errors.price = 'Цена должна быть больше 0'
    isValid = false
  }

  if (!form.image.trim()) {
    errors.image = 'Добавьте изображение или ссылку на него'
    isValid = false
  }

  return isValid
}

function handleSubmit() {
  if (props.isSubmitting || !validate()) return

  emit('save', {
    name: form.name.trim(),
    description: form.description.trim(),
    price: Number(form.price),
    active: form.active,
    image: form.image.trim(),
  })
}
</script>

<template>
  <BaseModal
    :open="open"
    :title="modalTitle"
    :description="modalDescription"
    size="wide"
    @close="handleClose"
  >
    <form class="product-form" novalidate @submit.prevent="handleSubmit">
      <div class="product-form__layout">
        <div class="product-form__fields">
          <p v-if="errorMessage" class="product-form__alert" role="alert">{{ errorMessage }}</p>

          <label class="form-field">
            <span class="form-field__label">Название *</span>
            <span class="form-field__control">
              <input
                v-model="form.name"
                class="form-field__input form-field__input--plain"
                :class="{ 'form-field__input--error': errors.name }"
                type="text"
                name="product-name"
                placeholder="Например: Молоко Домик в деревне, 2,5%"
                :disabled="isSubmitting"
              />
            </span>
            <span v-if="errors.name" class="form-field__error">{{ errors.name }}</span>
          </label>

          <label class="form-field">
            <span class="form-field__label">Описание</span>
            <span class="form-field__control">
              <textarea
                v-model="form.description"
                class="form-field__textarea"
                name="product-description"
                rows="3"
                placeholder="Краткое описание товара"
                :disabled="isSubmitting"
              ></textarea>
            </span>
          </label>

          <div class="product-form__row">
            <label class="form-field">
              <span class="form-field__label">Цена, ₽ *</span>
              <span class="form-field__control">
                <input
                  v-model="form.price"
                  class="form-field__input form-field__input--plain"
                  :class="{ 'form-field__input--error': errors.price }"
                  type="number"
                  name="product-price"
                  min="1"
                  step="1"
                  placeholder="0"
                  :disabled="isSubmitting"
                />
              </span>
              <span v-if="errors.price" class="form-field__error">{{ errors.price }}</span>
            </label>

            <label class="form-field">
              <span class="form-field__label">Статус активности</span>
              <span class="form-field__control">
                <select
                  v-model="form.active"
                  class="form-field__select"
                  name="product-active"
                  :disabled="isSubmitting"
                >
                  <option :value="true">В наличии</option>
                  <option :value="false">Нет на складе</option>
                </select>
              </span>
            </label>
          </div>

          <label class="form-field">
            <span class="form-field__label">URL изображения *</span>
            <span class="form-field__control">
              <input
                v-model="form.image"
                class="form-field__input form-field__input--plain"
                :class="{ 'form-field__input--error': errors.image }"
                type="text"
                name="product-image"
                placeholder="https://example.com/image.jpg"
                :disabled="isSubmitting"
              />
            </span>
            <span v-if="errors.image" class="form-field__error">{{ errors.image }}</span>
          </label>

          <label class="product-form__file">
            <span class="form-field__label">Или загрузите изображение с устройства</span>
            <input
              ref="fileInput"
              class="product-form__file-input"
              type="file"
              accept="image/*"
              :disabled="isSubmitting"
              @change="handleFileChange"
            />
          </label>
        </div>

        <aside class="product-form__preview" aria-label="Предпросмотр товара">
          <span class="product-form__preview-label">Предпросмотр</span>
          <div class="product-form__preview-media">
            <img
              v-if="form.image"
              :src="form.image"
              :alt="form.name || 'Предпросмотр товара'"
              class="product-form__preview-image"
            />
            <span v-else class="product-form__preview-placeholder">Нет изображения</span>
          </div>
          <strong class="product-form__preview-name">
            {{ form.name || 'Название товара' }}
          </strong>
          <span class="product-form__preview-price">
            {{ form.price ? formatPrice(Number(form.price) || 0) : '0 ₽' }}
          </span>
          <span
            class="product-form__preview-status"
            :class="{ 'product-form__preview-status--off': !form.active }"
          >
            {{ form.active ? 'В наличии' : 'Нет на складе' }}
          </span>
        </aside>
      </div>

      <div class="product-form__actions">
        <button
          type="button"
          class="product-form__cancel"
          :disabled="isSubmitting"
          @click="handleClose"
        >
          Отмена
        </button>
        <button type="submit" class="primary-button product-form__submit" :disabled="isSubmitting">
          {{ isSubmitting ? 'Сохраняем…' : isEditing ? 'Сохранить изменения' : 'Добавить товар' }}
        </button>
      </div>
    </form>
  </BaseModal>
</template>

<style scoped>
.product-form {
  padding: 22px 26px 26px;
  overflow-y: auto;
}

.product-form__layout {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  gap: 22px;
}

.product-form__fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.product-form__alert {
  margin: 0;
  padding: 11px 14px;
  color: #c02648;
  font-size: 13px;
  font-weight: 600;
  background: rgba(255, 59, 92, 0.09);
  border-radius: 13px;
}

.product-form__row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.form-field__input--plain {
  padding-left: 16px;
}

.form-field__textarea,
.form-field__select {
  width: 100%;
  padding: 13px 16px;
  color: var(--color-text);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  background: var(--color-control);
  border: 2px solid transparent;
  border-radius: 16px;
  outline: none;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.form-field__textarea {
  min-height: 88px;
  resize: vertical;
}

.form-field__textarea:focus,
.form-field__select:focus {
  background: var(--color-surface);
  border-color: var(--color-brand);
  box-shadow: 0 0 0 4px rgba(255, 59, 92, 0.1);
}

.form-field__textarea:disabled,
.form-field__select:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

.product-form__file {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-form__file-input {
  font-size: 13px;
  color: #5f626a;
}

.product-form__preview {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 16px;
  background: #f7f7f8;
  border-radius: 20px;
}

.product-form__preview-label {
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.product-form__preview-media {
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--color-surface);
  border-radius: 16px;
}

.product-form__preview-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.product-form__preview-placeholder {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}

.product-form__preview-name {
  color: var(--color-text);
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.product-form__preview-price {
  color: var(--color-text);
  font-size: 20px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.product-form__preview-status {
  padding: 5px 10px;
  color: #1f9d63;
  font-size: 11px;
  font-weight: 800;
  background: rgba(31, 157, 99, 0.1);
  border-radius: 9px;
}

.product-form__preview-status--off {
  color: #c02648;
  background: rgba(192, 38, 72, 0.1);
}

.product-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.product-form__cancel {
  min-height: 52px;
  padding: 0 20px;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  background: var(--color-control);
  border: 0;
  border-radius: 16px;
  transition: background-color 0.18s ease;
}

.product-form__cancel:hover:not(:disabled) {
  background: var(--color-control-hover);
}

.product-form__cancel:disabled {
  cursor: wait;
  opacity: 0.6;
}

.product-form__cancel:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.product-form__submit {
  min-height: 52px;
  padding: 0 22px;
  border-radius: 16px;
}

@media (max-width: 760px) {
  .product-form {
    padding: 18px 16px 22px;
  }

  .product-form__layout {
    grid-template-columns: 1fr;
  }

  .product-form__preview {
    order: -1;
  }

  .product-form__preview-media {
    max-width: 180px;
  }

  .product-form__row {
    grid-template-columns: 1fr;
  }

  .product-form__actions {
    flex-direction: column-reverse;
  }

  .product-form__cancel,
  .product-form__submit {
    width: 100%;
  }
}
</style>
