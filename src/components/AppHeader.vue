<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import AddressModal from '@/components/modals/AddressModal.vue'
import AuthModal from '@/components/modals/AuthModal.vue'

const searchQuery = ref('')
const address = ref('')
const userPhone = ref('')
const activeModal = ref(null)
const isMenuOpen = ref(false)
const moreRef = ref(null)

function openModal(modal) {
  isMenuOpen.value = false
  activeModal.value = modal
}

function closeModal() {
  activeModal.value = null
}

function handleAddressSave(nextAddress) {
  address.value = nextAddress
  closeModal()
}

function handleAuthSubmit(phone) {
  userPhone.value = phone
  closeModal()
}

function clearSearch() {
  searchQuery.value = ''
}

function handleDocumentPointerDown(event) {
  if (isMenuOpen.value && moreRef.value && !moreRef.value.contains(event.target)) {
    isMenuOpen.value = false
  }
}

function handleDocumentKeydown(event) {
  if (event.key === 'Escape' && isMenuOpen.value) {
    isMenuOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', handleDocumentPointerDown)
  document.addEventListener('keydown', handleDocumentKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleDocumentPointerDown)
  document.removeEventListener('keydown', handleDocumentKeydown)
})
</script>

<template>
  <header class="app-header">
    <div class="app-header__panel">
      <div class="app-header__decor" aria-hidden="true">
        <span class="confetti confetti--bar-top-one"></span>
        <span class="confetti confetti--arc-top"></span>
        <span class="confetti confetti--bar-top-two"></span>
        <span class="confetti confetti--drop-top"></span>
        <span class="confetti confetti--ring-top"></span>
        <svg class="confetti confetti--doodle" viewBox="0 0 48 32" fill="none">
          <path
            d="M7 27c-5-6 1-16 9-11 6 4 11 1 11-4 0-5 8-7 11-2"
            stroke="#ff9787"
            stroke-width="5"
            stroke-linecap="round"
          />
          <circle cx="19" cy="7" r="6" fill="#ffb1a5" />
          <circle cx="17.5" cy="6.5" r="1" fill="#ffffff" />
          <circle cx="21.5" cy="6.5" r="1" fill="#ffffff" />
          <path
            d="M17.5 9.3c1 1 2.4 1 3.4 0"
            stroke="#ffffff"
            stroke-width="1.2"
            stroke-linecap="round"
          />
        </svg>
        <span class="confetti confetti--arc-right"></span>
        <span class="confetti confetti--dome">
          <svg class="confetti__flower" viewBox="0 0 28 28" fill="none">
            <g fill="#ffb39f">
              <circle cx="14" cy="6.5" r="5" />
              <circle cx="21" cy="11.6" r="5" />
              <circle cx="18.3" cy="19.6" r="5" />
              <circle cx="9.7" cy="19.6" r="5" />
              <circle cx="7" cy="11.6" r="5" />
            </g>
            <circle cx="14" cy="13.6" r="3.8" fill="#ff8d76" />
          </svg>
        </span>
        <span class="confetti confetti--bar-bottom-left"></span>
        <span class="confetti confetti--bar-bottom-mid"></span>
        <span class="confetti confetti--ring-bottom"></span>
        <span class="confetti confetti--arc-bottom"></span>
      </div>

      <a class="app-header__logo" href="/" aria-label="Вкусность Маркет — на главную">
        вкусность маркет
      </a>

      <button
        type="button"
        class="header-address"
        :title="address || 'Указать адрес доставки'"
        aria-haspopup="dialog"
        @click="openModal('address')"
      >
        <span class="header-address__icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 21s7-5.4 7-11.5A7 7 0 0 0 5 9.5C5 15.6 12 21 12 21Z"
              stroke="currentColor"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" stroke-width="2" />
          </svg>
        </span>
        <span class="header-address__text">
          <span class="header-address__caption">Доставка</span>
          <span class="header-address__value">{{ address || 'Укажите адрес' }}</span>
        </span>
        <svg
          class="header-address__chevron"
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="m4 6 4 4 4-4"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <form
        class="header-search"
        role="search"
        @submit.prevent
      >
        <svg
          class="header-search__icon"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2.2" />
          <path
            d="m16.2 16.2 4.3 4.3"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
          />
        </svg>
        <input
          v-model="searchQuery"
          class="header-search__input"
          type="text"
          name="search"
          placeholder="Искать в Вкусность Маркете"
          aria-label="Поиск по каталогу"
          autocomplete="off"
          enterkeyhint="search"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="header-search__clear"
          aria-label="Очистить поиск"
          @click="clearSearch"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M2.5 2.5 9.5 9.5M9.5 2.5 2.5 9.5"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </form>

      <div class="app-header__actions">
        <button
          type="button"
          class="header-login"
          :title="userPhone ? `Вы вошли как ${userPhone}` : undefined"
          aria-haspopup="dialog"
          @click="openModal('auth')"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="8" r="3.6" fill="currentColor" />
            <path
              d="M4.8 19.2c.7-3.6 3.4-5.6 7.2-5.6s6.5 2 7.2 5.6c.1.6-.4 1.1-1 1.1H5.8c-.6 0-1.1-.5-1-1.1Z"
              fill="currentColor"
            />
          </svg>
          <span class="header-login__label">{{ userPhone ? 'Вы вошли' : 'Войти' }}</span>
        </button>

        <div ref="moreRef" class="header-more">
          <button
            type="button"
            class="header-more__button"
            aria-label="Дополнительное меню"
            aria-haspopup="menu"
            :aria-expanded="isMenuOpen"
            @click="isMenuOpen = !isMenuOpen"
          >
            <svg width="25" height="25" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 3.2C6.7 3.2 2.4 6.95 2.4 11.6c0 2.2.9 4.2 2.4 5.75l-.85 3.45 3.9-.9c1.28.5 2.68.78 4.15.78 5.3 0 9.6-3.75 9.6-8.4S17.3 3.2 12 3.2Z"
                fill="currentColor"
              />
              <circle cx="8" cy="11.7" r="1.25" fill="#f2f2f3" />
              <circle cx="12" cy="11.7" r="1.25" fill="#f2f2f3" />
              <circle cx="16" cy="11.7" r="1.25" fill="#f2f2f3" />
            </svg>
          </button>

          <Transition name="menu">
            <div v-if="isMenuOpen" class="header-menu" role="menu">
              <button
                type="button"
                class="header-menu__item"
                role="menuitem"
                @click="openModal('address')"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 21s7-5.4 7-11.5A7 7 0 0 0 5 9.5C5 15.6 12 21 12 21Z"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linejoin="round"
                  />
                  <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" stroke-width="2" />
                </svg>
                <span>Адрес доставки</span>
              </button>
              <button
                type="button"
                class="header-menu__item"
                role="menuitem"
                @click="openModal('auth')"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="8" r="3.6" fill="currentColor" />
                  <path
                    d="M4.8 19.2c.7-3.6 3.4-5.6 7.2-5.6s6.5 2 7.2 5.6c.1.6-.4 1.1-1 1.1H5.8c-.6 0-1.1-.5-1-1.1Z"
                    fill="currentColor"
                  />
                </svg>
                <span>Вход или регистрация</span>
              </button>
            </div>
          </Transition>
        </div>
      </div>
    </div>

    <AddressModal
      :open="activeModal === 'address'"
      :initial-address="address"
      @close="closeModal"
      @save="handleAddressSave"
    />
    <AuthModal
      :open="activeModal === 'auth'"
      :initial-phone="userPhone"
      @close="closeModal"
      @submit="handleAuthSubmit"
    />
  </header>
</template>

<style scoped>
.app-header {
  padding: 12px 24px 14px;
  background: var(--color-background);
}

.app-header__panel {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: auto minmax(150px, 225px) minmax(0, 1fr) auto;
  grid-template-areas: 'logo address search actions';
  align-items: center;
  column-gap: clamp(12px, 1.2vw, 22px);
  width: 100%;
  max-width: 1872px;
  height: 80px;
  margin: 0 auto;
  padding: 0 26px;
  background: var(--color-surface);
  border-radius: 26px;
  box-shadow: 0 3px 16px rgba(31, 32, 36, 0.05);
}

.app-header__decor {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  border-radius: inherit;
}

.app-header__logo,
.header-address,
.header-search,
.app-header__actions {
  position: relative;
  z-index: 1;
}

.app-header__logo {
  grid-area: logo;
  display: inline-flex;
  align-items: center;
  color: var(--color-brand);
  font-size: clamp(23px, 1.7vw, 30px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.06em;
  text-decoration: none;
  white-space: nowrap;
  user-select: none;
  border-radius: 10px;
  transition:
    opacity 0.18s ease,
    transform 0.15s ease;
}

.app-header__logo:hover {
  opacity: 0.88;
}

.app-header__logo:active {
  transform: scale(0.985);
}

.app-header__logo:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 6px;
}

.header-address {
  grid-area: address;
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  max-width: 100%;
  padding: 6px 10px 6px 7px;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 18px;
  transition: background-color 0.18s ease;
}

.header-address:hover {
  background: #f7f7f8;
}

.header-address:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.header-address__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 38px;
  height: 38px;
  color: var(--color-brand);
  background: #fff0f3;
  border-radius: 50%;
}

.header-address__text {
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.header-address__caption {
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.15;
}

.header-address__value {
  overflow: hidden;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-address__chevron {
  flex: none;
  color: var(--color-muted);
  transition: transform 0.18s ease;
}

.header-address:hover .header-address__chevron {
  color: var(--color-text);
  transform: translateY(1px);
}

.header-search {
  grid-area: search;
  display: flex;
  align-items: center;
  min-width: 0;
  height: 52px;
}

.header-search__icon {
  position: absolute;
  left: 20px;
  color: var(--color-text);
  pointer-events: none;
  transition: color 0.18s ease;
}

.header-search__input {
  width: 100%;
  height: 100%;
  padding: 0 48px 0 52px;
  color: var(--color-text);
  font-size: 17px;
  font-weight: 500;
  appearance: none;
  background: var(--color-control);
  border: 2px solid transparent;
  border-radius: 50px;
  outline: none;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.header-search__input::placeholder {
  color: #8c8f97;
  opacity: 1;
  transition: color 0.18s ease;
}

.header-search:hover .header-search__input {
  background: var(--color-control-hover);
}

.header-search:focus-within .header-search__input {
  background: var(--color-surface);
  border-color: var(--color-brand);
  box-shadow: 0 0 0 4px rgba(255, 59, 92, 0.1);
}

.header-search:focus-within .header-search__input::placeholder {
  color: #a4a6ad;
}

.header-search:focus-within .header-search__icon {
  color: var(--color-brand);
}

.header-search__clear {
  position: absolute;
  right: 14px;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  color: #62656c;
  cursor: pointer;
  background: #e1e1e4;
  border: 0;
  border-radius: 50%;
  transition:
    color 0.15s ease,
    background-color 0.15s ease;
}

.header-search__clear:hover {
  color: var(--color-text);
  background: #d4d4d8;
}

.header-search__clear:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.app-header__actions {
  grid-area: actions;
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-login {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: clamp(172px, 13.8vw, 250px);
  height: 52px;
  padding: 0 24px;
  color: var(--color-text);
  font-size: 18px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  background: var(--color-control);
  border: 0;
  border-radius: 50px;
  transition:
    background-color 0.18s ease,
    transform 0.15s ease;
}

.header-login:hover {
  background: var(--color-control-hover);
}

.header-login:active {
  transform: scale(0.985);
}

.header-login:focus-visible,
.header-more__button:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

.header-more {
  position: relative;
  flex: none;
}

.header-more__button {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  padding: 0;
  color: var(--color-text);
  cursor: pointer;
  background: var(--color-control);
  border: 0;
  border-radius: 50%;
  transition:
    background-color 0.18s ease,
    transform 0.15s ease;
}

.header-more__button:hover {
  background: var(--color-control-hover);
}

.header-more__button:active {
  transform: scale(0.96);
}

.header-menu {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  z-index: 20;
  width: 238px;
  padding: 8px;
  background: var(--color-surface);
  border-radius: 20px;
  box-shadow:
    0 18px 44px rgba(31, 32, 36, 0.16),
    0 3px 10px rgba(31, 32, 36, 0.08);
  transform-origin: top right;
}

.header-menu__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 12px;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 12px;
  transition: background-color 0.15s ease;
}

.header-menu__item:hover {
  background: #f5f5f6;
}

.header-menu__item:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: -1px;
}

.header-menu__item svg {
  flex: none;
  color: var(--color-brand);
}

.menu-enter-active,
.menu-leave-active {
  transition:
    opacity 0.16s ease,
    transform 0.18s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.96);
}

.confetti {
  position: absolute;
  display: block;
  pointer-events: none;
}

.confetti--bar-top-one {
  top: 1px;
  left: 2.7%;
  width: 20px;
  height: 8px;
  background: #ffb074;
  border-radius: 4px;
  transform: rotate(36deg);
}

.confetti--arc-top {
  top: -12px;
  left: 5.9%;
  width: 26px;
  height: 26px;
  border: 5px solid #ffb6c4;
  border-bottom-color: transparent;
  border-left-color: transparent;
  border-radius: 50%;
  transform: rotate(14deg);
}

.confetti--bar-top-two {
  top: 5px;
  left: 9.2%;
  width: 22px;
  height: 8px;
  background: #ffb074;
  border-radius: 4px;
  transform: rotate(56deg);
}

.confetti--drop-top {
  top: -6px;
  left: 30.3%;
  width: 18px;
  height: 10px;
  background: #ffa7bd;
  border-radius: 50%;
  transform: rotate(-42deg);
}

.confetti--ring-top {
  top: -10px;
  left: 42%;
  width: 25px;
  height: 25px;
  border: 4px solid #1c7d7d;
  border-right-color: transparent;
  border-radius: 50%;
  transform: rotate(30deg);
}

.confetti--doodle {
  top: -2px;
  left: 65.4%;
  width: 42px;
  height: 28px;
}

.confetti--arc-right {
  top: -8px;
  left: 95.4%;
  width: 24px;
  height: 24px;
  border: 5px solid #ffb1c1;
  border-bottom-color: transparent;
  border-left-color: transparent;
  border-radius: 50%;
  transform: rotate(15deg);
}

.confetti--dome {
  bottom: -1px;
  left: clamp(130px, 11.5vw, 222px);
  width: 64px;
  height: 44px;
  background: #1c7d7d;
  border-radius: 52px 52px 7px 7px;
}

.confetti__flower {
  position: absolute;
  top: -14px;
  right: -10px;
  width: 28px;
  height: 28px;
  filter: drop-shadow(0 2px 3px rgba(28, 125, 125, 0.12));
  transform: rotate(10deg);
}

.confetti--bar-bottom-left {
  bottom: 7px;
  left: 2.7%;
  width: 26px;
  height: 8px;
  background: #ffb074;
  border-radius: 4px;
  transform: rotate(43deg);
}

.confetti--bar-bottom-mid {
  bottom: -2px;
  left: 27.9%;
  width: 25px;
  height: 8px;
  background: #ff6a5c;
  border-radius: 4px;
  transform: rotate(-58deg);
}

.confetti--ring-bottom {
  bottom: -10px;
  left: 52.7%;
  width: 25px;
  height: 25px;
  border: 4px solid #f1cfb3;
  border-right-color: transparent;
  border-radius: 50%;
  transform: rotate(25deg);
}

.confetti--arc-bottom {
  bottom: -8px;
  left: 88.6%;
  width: 24px;
  height: 26px;
  border: 6px solid #1c7d7d;
  border-top-color: transparent;
  border-right-color: transparent;
  border-radius: 50%;
  transform: rotate(32deg);
}

@media (max-width: 1100px) {
  .app-header {
    padding: 10px 20px 12px;
  }

  .app-header__panel {
    grid-template-columns: minmax(0, 1fr) auto auto;
    grid-template-areas:
      'logo address actions'
      'search search search';
    row-gap: 12px;
    height: auto;
    padding: 14px 18px;
    border-radius: 24px;
  }

  .app-header__logo {
    font-size: clamp(22px, 2.8vw, 27px);
  }

  .header-address {
    justify-self: start;
  }

  .header-address__text {
    max-width: 150px;
  }

  .header-search {
    height: 48px;
  }

  .header-search__input {
    font-size: 16px;
  }

  .header-login {
    min-width: 170px;
    height: 48px;
    padding: 0 20px;
    font-size: 16px;
  }

  .header-more__button {
    width: 48px;
    height: 48px;
  }
}

@media (max-width: 760px) {
  .app-header {
    padding: 8px 12px 12px;
  }

  .app-header__panel {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'logo actions'
      'search search'
      'address address';
    row-gap: 10px;
    padding: 12px;
    border-radius: 22px;
  }

  .app-header__logo {
    font-size: clamp(18px, 5.5vw, 24px);
  }

  .app-header__actions {
    gap: 8px;
  }

  .header-login {
    width: 48px;
    min-width: 48px;
    height: 48px;
    padding: 0;
  }

  .header-login__label {
    display: none;
  }

  .header-address {
    width: 100%;
    max-width: none;
    padding: 8px 12px 8px 10px;
    background: var(--color-control);
  }

  .header-address:hover {
    background: var(--color-control-hover);
  }

  .header-address__text {
    flex: 1;
    max-width: none;
  }

  .header-address__chevron {
    margin-left: auto;
  }

  .confetti--arc-top,
  .confetti--bar-top-two,
  .confetti--ring-top,
  .confetti--doodle,
  .confetti--arc-right,
  .confetti--dome,
  .confetti--bar-bottom-left,
  .confetti--bar-bottom-mid,
  .confetti--ring-bottom,
  .confetti--arc-bottom {
    display: none;
  }

  .confetti--drop-top {
    right: 26%;
    left: auto;
  }
}
</style>
