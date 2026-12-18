<script setup>
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import addressIcon from '@/assets/images/other/символ адреса.png'
import accountIcon from '@/assets/images/other/символ аккаунта.png'
import searchIcon from '@/assets/images/other/символ поиска лупа.png'
import { useShopStore } from '@/composables/useShopStore'

const { state, openModal, openAuth, setSearchQuery, clearSession } = useShopStore()
const router = useRouter()

const searchQuery = computed({
  get: () => state.searchQuery,
  set: (value) => setSearchQuery(value),
})
const address = computed(() => state.address)
const isAuthorized = computed(() => Boolean(state.token))
const userLabel = computed(() => state.user?.name || state.userEmail || 'Профиль')

function clearSearch() {
  setSearchQuery('')
}

function handleLogin() {
  openAuth('login')
}

function handleRegister() {
  openAuth('register')
}

function handleProfile() {
  router.push({ name: 'profile' })
}

function handleLogout() {
  clearSession()
  if (router.currentRoute.value.name === 'profile') {
    router.push({ name: 'home' })
  }
}
</script>

<template>
  <header class="app-header">
    <div class="app-header__panel">
      <RouterLink class="app-header__logo" to="/" aria-label="Вкусность Маркет — на главную">
        Вкусность маркет
      </RouterLink>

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
        <template v-if="isAuthorized">
          <button
            type="button"
            class="header-login header-login--profile"
            :title="`Открыть профиль: ${userLabel}`"
            aria-label="Открыть личный кабинет"
            @click="handleProfile"
          >
            <img :src="accountIcon" class="header-login__icon" alt="" aria-hidden="true" />
            <span class="header-login__label">Кабинет</span>
          </button>
          <button
            type="button"
            class="header-register header-register--logout"
            aria-label="Выйти из аккаунта"
            @click="handleLogout"
          >
            <span class="header-register__label">Выйти</span>
          </button>
        </template>
        <template v-else>
          <button
            type="button"
            class="header-login"
            aria-label="Войти"
            aria-haspopup="dialog"
            @click="handleLogin"
          >
            <img :src="accountIcon" class="header-login__icon" alt="" aria-hidden="true" />
            <span class="header-login__label">Войти</span>
          </button>
          <button
            type="button"
            class="header-register"
            aria-label="Регистрация"
            aria-haspopup="dialog"
            @click="handleRegister"
          >
            <span class="header-register__label">Регистрация</span>
          </button>
        </template>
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
  min-width: clamp(132px, 10vw, 180px);
  height: 52px;
  padding: 0 20px;
  color: var(--color-text);
  font-size: 17px;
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

.header-register {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: clamp(144px, 11vw, 200px);
  height: 52px;
  padding: 0 20px;
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  background: var(--color-brand);
  border: 0;
  border-radius: 50px;
  transition:
    background-color 0.18s ease,
    transform 0.15s ease;
}

.header-register:hover {
  background: #f02d51;
}

.header-register--logout {
  color: var(--color-brand);
  background: rgba(255, 59, 92, 0.09);
}

.header-register--logout:hover {
  background: rgba(255, 59, 92, 0.16);
}

.header-login:active,
.header-register:active {
  transform: scale(0.985);
}

.header-login:focus-visible,
.header-register:focus-visible,
.header-address:focus-visible {
  outline: 3px solid rgba(255, 59, 92, 0.28);
  outline-offset: 2px;
}

@media (max-width: 1280px) {
  .header-register__label {
    display: none;
  }

  .header-register {
    min-width: 52px;
    width: 52px;
    padding: 0;
  }

  .header-register::before {
    content: '+';
    font-size: 24px;
    font-weight: 700;
    line-height: 1;
  }

  .header-register--logout::before {
    content: '↪';
    font-size: 20px;
  }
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
    min-width: 150px;
    height: 48px;
    padding: 0 18px;
    font-size: 16px;
  }

  .header-register {
    height: 48px;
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

  .header-login,
  .header-register {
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
}
</style>
