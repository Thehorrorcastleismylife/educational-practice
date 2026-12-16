<script setup>
import { ref } from 'vue'
import addressIcon from '@/assets/images/other/символ адреса.png'
import accountIcon from '@/assets/images/other/символ аккаунта.png'
import searchIcon from '@/assets/images/other/символ поиска лупа.png'
import AddressModal from '@/components/modals/AddressModal.vue'
import AuthModal from '@/components/modals/AuthModal.vue'

const searchQuery = ref('')
const address = ref('')
const userPhone = ref('')
const activeModal = ref(null)

function openModal(modal) {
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
        Вкусность маркет
      </a>

      <form
        class="header-search"
        role="search"
        @submit.prevent
      >
        <img
          :src="searchIcon"
          class="header-search__icon"
          alt=""
          aria-hidden="true"
        />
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
          :aria-label="userPhone ? 'Вы вошли' : 'Войти'"
          aria-haspopup="dialog"
          @click="openModal('auth')"
        >
          <img :src="accountIcon" class="header-login__icon" alt="" aria-hidden="true" />
          <span class="header-login__label">{{ userPhone ? 'Вы вошли' : 'Войти' }}</span>
        </button>
      </div>

      <button
        type="button"
        class="header-address"
        :title="address ? `Адрес доставки: ${address}` : 'Указать адрес доставки'"
        :aria-label="address ? `Адрес доставки: ${address}` : 'Указать адрес доставки'"
        aria-haspopup="dialog"
        @click="openModal('address')"
      >
        <img :src="addressIcon" class="header-address__icon" alt="" aria-hidden="true" />
        <span class="header-address__label">{{ address || 'Укажите адрес' }}</span>
      </button>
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
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  grid-template-areas: 'logo search actions address';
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
.header-search,
.app-header__actions,
.header-address {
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
  display: grid;
  flex: none;
  place-items: center;
  width: 56px;
  height: 56px;
  padding: 0;
  cursor: pointer;
  background: var(--color-control);
  border: 0;
  border-radius: 50%;
  transition:
    background-color 0.18s ease,
    transform 0.15s ease;
}

.header-address:hover {
  background: var(--color-control-hover);
}

.header-address:active {
  transform: scale(0.96);
}

.header-address__icon {
  width: 25px;
  height: 25px;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
  mix-blend-mode: multiply;
}

.header-address__label {
  display: none;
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
  width: 20px;
  height: 20px;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
  transition: opacity 0.18s ease;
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
  opacity: 0.65;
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

.header-login__icon {
  flex: none;
  width: 21px;
  height: 22px;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
  mix-blend-mode: multiply;
}

.header-login:active {
  transform: scale(0.985);
}

.header-login:focus-visible,
.header-address:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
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
      'logo actions address'
      'search search search';
    row-gap: 12px;
    height: auto;
    padding: 14px 18px;
    border-radius: 24px;
  }

  .app-header__logo {
    font-size: clamp(22px, 2.8vw, 27px);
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

  .header-address {
    width: 48px;
    height: 48px;
  }

  .header-address__icon {
    width: 22px;
    height: 22px;
  }
}

@media (max-width: 760px) {
  .app-header {
    padding: 8px 12px 12px;
  }

  .app-header__panel {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'address actions'
      'search search';
    row-gap: 10px;
    padding: 12px;
    border-radius: 22px;
  }

  .app-header__logo {
    display: none;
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
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    width: 100%;
    min-width: 0;
    height: 48px;
    padding: 0 16px 0 14px;
    background: var(--color-control);
    border-radius: 16px;
  }

  .header-address:hover {
    background: var(--color-control-hover);
  }

  .header-address__icon {
    flex: none;
    width: 20px;
    height: 20px;
  }

  .header-address__label {
    display: block;
    min-width: 0;
    overflow: hidden;
    color: var(--color-text);
    font-size: 15px;
    font-weight: 600;
    line-height: 1;
    text-overflow: ellipsis;
    white-space: nowrap;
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
