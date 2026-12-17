<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { formatPrice } from '@/services/catalogData'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  limits: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['update:modelValue'])

const rootRef = ref(null)
const isOpen = ref(false)
const draftMin = ref(props.modelValue.min)
const draftMax = ref(props.modelValue.max)

const isActive = computed(
  () =>
    props.modelValue.min > props.limits.min || props.modelValue.max < props.limits.max,
)

const triggerLabel = computed(() => {
  if (!isActive.value) return 'Цена'

  const { min, max } = props.modelValue
  if (min <= props.limits.min) return `Цена: до ${formatPrice(max)}`
  if (max >= props.limits.max) return `Цена: от ${formatPrice(min)}`

  return `Цена: ${formatPrice(min)} — ${formatPrice(max)}`
})

const rangeSpan = computed(() => props.limits.max - props.limits.min || 1)

const fillStyle = computed(() => {
  const minValue = Number.isFinite(Number(draftMin.value)) ? Number(draftMin.value) : props.limits.min
  const maxValue = Number.isFinite(Number(draftMax.value)) ? Number(draftMax.value) : props.limits.max
  const left = ((minValue - props.limits.min) / rangeSpan.value) * 100
  const right = ((maxValue - props.limits.min) / rangeSpan.value) * 100

  return {
    left: `${Math.min(100, Math.max(0, left))}%`,
    right: `${Math.min(100, Math.max(0, 100 - right))}%`,
  }
})

watch(
  () => props.modelValue,
  (value) => {
    if (!isOpen.value) {
      draftMin.value = value.min
      draftMax.value = value.max
    }
  },
  { deep: true },
)

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function syncDraft() {
  draftMin.value = props.modelValue.min
  draftMax.value = props.modelValue.max
}

function togglePopover() {
  if (!isOpen.value) {
    syncDraft()
  }
  isOpen.value = !isOpen.value
}

function closePopover() {
  isOpen.value = false
}

function handleMinRange(event) {
  const nextValue = Number(event.target.value)
  draftMin.value = Math.min(nextValue, Number(draftMax.value))
}

function handleMaxRange(event) {
  const nextValue = Number(event.target.value)
  draftMax.value = Math.max(nextValue, Number(draftMin.value))
}

function normalizeDraft() {
  let nextMin = Number(draftMin.value)
  let nextMax = Number(draftMax.value)

  if (!Number.isFinite(nextMin)) nextMin = props.limits.min
  if (!Number.isFinite(nextMax)) nextMax = props.limits.max

  nextMin = clamp(Math.round(nextMin), props.limits.min, props.limits.max)
  nextMax = clamp(Math.round(nextMax), props.limits.min, props.limits.max)

  const safeMin = Math.min(nextMin, nextMax)
  const safeMax = Math.max(nextMin, nextMax)
  draftMin.value = safeMin
  draftMax.value = safeMax

  return { min: safeMin, max: safeMax }
}

function applyFilter() {
  emit('update:modelValue', normalizeDraft())
  closePopover()
}

function resetFilter() {
  emit('update:modelValue', { min: props.limits.min, max: props.limits.max })
  draftMin.value = props.limits.min
  draftMax.value = props.limits.max
  closePopover()
}

function handleOutsideClick(event) {
  if (isOpen.value && rootRef.value && !rootRef.value.contains(event.target)) {
    closePopover()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsideClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsideClick)
})
</script>

<template>
  <div ref="rootRef" class="price-filter" @keydown.esc="closePopover">
    <button
      type="button"
      class="price-filter__trigger"
      :class="{ 'price-filter__trigger--active': isActive, 'price-filter__trigger--open': isOpen }"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      @click="togglePopover"
    >
      <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true">
        <path
          d="M2.5 4.5h12M4.5 8.5h8M7 12.5h3"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        />
      </svg>
      <span>{{ triggerLabel }}</span>
      <svg
        class="price-filter__arrow"
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="m2.5 4.5 3.5 3.5 3.5-3.5"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <Transition name="price-pop">
      <section
        v-if="isOpen"
        class="price-filter__popover"
        role="dialog"
        aria-label="Фильтр по цене"
      >
        <div class="price-filter__head">
          <h3 class="price-filter__title">Цена</h3>
          <button type="button" class="price-filter__reset" @click="resetFilter">
            Сбросить
          </button>
        </div>

        <div class="price-filter__fields">
          <label class="price-filter__field">
            <span class="price-filter__field-label">от</span>
            <span class="price-filter__field-control">
              <input
                v-model.number="draftMin"
                class="price-filter__input"
                type="number"
                inputmode="numeric"
                :min="limits.min"
                :max="limits.max"
                :step="limits.step"
                aria-label="Минимальная цена"
                @change="normalizeDraft"
              />
              <span class="price-filter__currency">₽</span>
            </span>
          </label>

          <span class="price-filter__dash" aria-hidden="true">—</span>

          <label class="price-filter__field">
            <span class="price-filter__field-label">до</span>
            <span class="price-filter__field-control">
              <input
                v-model.number="draftMax"
                class="price-filter__input"
                type="number"
                inputmode="numeric"
                :min="limits.min"
                :max="limits.max"
                :step="limits.step"
                aria-label="Максимальная цена"
                @change="normalizeDraft"
              />
              <span class="price-filter__currency">₽</span>
            </span>
          </label>
        </div>

        <div class="price-filter__slider">
          <div class="price-filter__track">
            <div class="price-filter__fill" :style="fillStyle"></div>
          </div>
          <input
            class="price-filter__range price-filter__range--min"
            type="range"
            :min="limits.min"
            :max="limits.max"
            :step="limits.step"
            :value="draftMin"
            aria-label="Ползунок минимальной цены"
            @input="handleMinRange"
          />
          <input
            class="price-filter__range price-filter__range--max"
            type="range"
            :min="limits.min"
            :max="limits.max"
            :step="limits.step"
            :value="draftMax"
            aria-label="Ползунок максимальной цены"
            @input="handleMaxRange"
          />
        </div>

        <div class="price-filter__scale">
          <span>{{ formatPrice(limits.min) }}</span>
          <span>{{ formatPrice(limits.max) }}</span>
        </div>

        <button type="button" class="primary-button price-filter__apply" @click="applyFilter">
          Применить
        </button>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
.price-filter {
  position: relative;
}

.price-filter__trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 16px;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  background: var(--color-surface);
  border: 1.5px solid transparent;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(31, 32, 36, 0.04);
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    color 0.18s ease;
}

.price-filter__trigger:hover {
  background: #fbfbfc;
  border-color: #e5e5e9;
}

.price-filter__trigger:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.price-filter__trigger--open {
  border-color: var(--color-brand);
}

.price-filter__trigger--active {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.08);
  border-color: rgba(255, 59, 92, 0.35);
}

.price-filter__arrow {
  transition: transform 0.2s ease;
}

.price-filter__trigger--open .price-filter__arrow {
  transform: rotate(180deg);
}

.price-filter__popover {
  position: absolute;
  top: calc(100% + 10px);
  left: 0;
  z-index: 30;
  width: min(360px, calc(100vw - 48px));
  padding: 20px;
  background: var(--color-surface);
  border-radius: 22px;
  box-shadow: 0 18px 48px rgba(25, 26, 31, 0.18);
  transform-origin: top left;
}

.price-filter__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.price-filter__title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.price-filter__reset {
  padding: 5px 10px;
  color: var(--color-brand);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  background: rgba(255, 59, 92, 0.08);
  border: 0;
  border-radius: 9px;
  transition: background-color 0.18s ease;
}

.price-filter__reset:hover {
  background: rgba(255, 59, 92, 0.15);
}

.price-filter__fields {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  margin-top: 18px;
}

.price-filter__field {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.price-filter__field-label {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}

.price-filter__field-control {
  position: relative;
  display: flex;
  align-items: center;
}

.price-filter__input {
  width: 100%;
  height: 44px;
  padding: 0 28px 0 12px;
  color: var(--color-text);
  font-size: 15px;
  font-weight: 700;
  appearance: textfield;
  background: var(--color-control);
  border: 2px solid transparent;
  border-radius: 12px;
  outline: none;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease;
}

.price-filter__input::-webkit-outer-spin-button,
.price-filter__input::-webkit-inner-spin-button {
  margin: 0;
  appearance: none;
}

.price-filter__input:focus {
  background: var(--color-surface);
  border-color: var(--color-brand);
}

.price-filter__currency {
  position: absolute;
  right: 11px;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 600;
  pointer-events: none;
}

.price-filter__dash {
  padding-bottom: 12px;
  color: var(--color-muted);
}

.price-filter__slider {
  position: relative;
  height: 24px;
  margin-top: 20px;
}

.price-filter__track {
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  height: 5px;
  background: #e9e9ed;
  border-radius: 99px;
  transform: translateY(-50%);
}

.price-filter__fill {
  position: absolute;
  top: 0;
  bottom: 0;
  background: var(--color-brand);
  border-radius: 99px;
}

.price-filter__range {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 24px;
  margin: 0;
  appearance: none;
  pointer-events: none;
  background: transparent;
  outline: none;
}

.price-filter__range::-webkit-slider-thumb {
  width: 22px;
  height: 22px;
  appearance: none;
  pointer-events: auto;
  cursor: grab;
  background: var(--color-surface);
  border: 5px solid var(--color-brand);
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(255, 59, 92, 0.28);
}

.price-filter__range::-webkit-slider-thumb:active {
  cursor: grabbing;
}

.price-filter__range::-moz-range-thumb {
  width: 12px;
  height: 12px;
  pointer-events: auto;
  cursor: grab;
  background: var(--color-surface);
  border: 5px solid var(--color-brand);
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(255, 59, 92, 0.28);
}

.price-filter__range:focus-visible::-webkit-slider-thumb {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.price-filter__range--max {
  z-index: 1;
}

.price-filter__scale {
  display: flex;
  justify-content: space-between;
  margin-top: 2px;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}

.price-filter__apply {
  width: 100%;
  min-height: 48px;
  margin-top: 16px;
  font-size: 15px;
  border-radius: 14px;
}

.price-pop-enter-active,
.price-pop-leave-active {
  transition:
    opacity 0.16s ease,
    transform 0.18s ease;
}

.price-pop-enter-from,
.price-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
