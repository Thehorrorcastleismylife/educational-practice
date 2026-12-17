<script setup>
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  size: {
    type: String,
    default: 'default',
  },
  hideHeader: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close'])

const titleId = useId()
const descriptionId = `${titleId}-description`
const dialogRef = ref(null)

let previouslyFocusedElement = null
let previousBodyOverflow = ''

function getFocusableElements() {
  if (!dialogRef.value) return []

  return Array.from(
    dialogRef.value.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    ),
  )
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }

  if (event.key !== 'Tab' || !dialogRef.value) return

  const focusableElements = getFocusableElements()
  if (focusableElements.length === 0) {
    event.preventDefault()
    dialogRef.value.focus()
    return
  }

  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]
  const activeElement = document.activeElement
  const isFocusInside = dialogRef.value.contains(activeElement)

  if (event.shiftKey && (activeElement === firstElement || !isFocusInside)) {
    event.preventDefault()
    lastElement.focus()
  } else if (!event.shiftKey && (activeElement === lastElement || !isFocusInside)) {
    event.preventDefault()
    firstElement.focus()
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      previouslyFocusedElement =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      previousBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeydown)

      await nextTick()
      const autofocusElement = dialogRef.value?.querySelector('[data-autofocus]') ?? dialogRef.value
      autofocusElement?.focus({ preventScroll: true })
      return
    }

    window.removeEventListener('keydown', handleKeydown)
    document.body.style.overflow = previousBodyOverflow
    previouslyFocusedElement?.focus({ preventScroll: true })
  },
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (props.open) {
    document.body.style.overflow = previousBodyOverflow
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal" role="presentation" @click.self="emit('close')">
        <section
          ref="dialogRef"
          class="modal__dialog"
          :class="{ 'modal__dialog--wide': size === 'wide' }"
          role="dialog"
          aria-modal="true"
          :aria-label="hideHeader ? title : undefined"
          :aria-labelledby="hideHeader ? undefined : titleId"
          :aria-describedby="description ? descriptionId : undefined"
          tabindex="-1"
        >
          <button class="modal__close" type="button" aria-label="Закрыть окно" @click="emit('close')">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d="M2.5 2.5 11.5 11.5M11.5 2.5 2.5 11.5"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
          </button>

          <header v-if="!hideHeader" class="modal__header">
            <h2 :id="titleId" class="modal__title">{{ title }}</h2>
            <p v-if="description" :id="descriptionId" class="modal__description">
              {{ description }}
            </p>
          </header>

          <slot />
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow-y: auto;
  background: rgba(24, 25, 29, 0.48);
  backdrop-filter: blur(3px);
}

.modal__dialog {
  position: relative;
  width: min(100%, 480px);
  margin: auto;
  padding: 34px 32px 32px;
  background: var(--color-surface);
  border-radius: 28px;
  outline: none;
  box-shadow: 0 24px 64px rgba(20, 21, 25, 0.24);
}

.modal__dialog--wide {
  width: min(100%, 920px);
  padding: 0;
  overflow: hidden;
}

.modal__dialog--wide .modal__close {
  top: 18px;
  right: 18px;
  z-index: 3;
  background: rgba(242, 242, 243, 0.92);
  backdrop-filter: blur(6px);
}

.modal__close {
  position: absolute;
  top: 18px;
  right: 18px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  color: #5d6068;
  cursor: pointer;
  background: var(--color-control);
  border: 0;
  border-radius: 50%;
  transition:
    color 0.18s ease,
    background-color 0.18s ease,
    transform 0.18s ease;
}

.modal__close:hover {
  color: var(--color-text);
  background: var(--color-control-hover);
  transform: rotate(4deg);
}

.modal__close:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.modal__header {
  padding-right: 44px;
}

.modal__title {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(24px, 3vw, 28px);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.035em;
}

.modal__description {
  margin: 10px 0 0;
  color: var(--color-muted);
  font-size: 15px;
  line-height: 1.45;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal__dialog,
.modal-leave-active .modal__dialog {
  transition:
    opacity 0.2s ease,
    transform 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal__dialog,
.modal-leave-to .modal__dialog {
  opacity: 0;
  transform: translateY(14px) scale(0.97);
}

@media (max-width: 560px) {
  .modal {
    align-items: flex-end;
    padding: 12px;
  }

  .modal__dialog {
    padding: 30px 20px 22px;
    border-radius: 26px;
  }

  .modal__dialog--wide {
    padding: 0;
    overflow-y: auto;
  }

  .modal__dialog--wide .modal__close {
    top: 12px;
    right: 12px;
  }

  .modal__close {
    top: 16px;
    right: 16px;
  }
}
</style>
