import { computed, reactive } from 'vue'
import { getProductById } from '@/services/catalogData'
import { fetchCurrentUser, signIn, signUp } from '@/services/fakeApi'

const TOKEN_STORAGE_KEY = 'vkusnost_auth_token'
const EMAIL_STORAGE_KEY = 'vkusnost_auth_email'

function readStoredValue(key) {
  if (typeof window === 'undefined') return ''

  try {
    return window.localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function writeStoredValue(key, value) {
  if (typeof window === 'undefined') return

  try {
    if (value) {
      window.localStorage.setItem(key, value)
    } else {
      window.localStorage.removeItem(key)
    }
  } catch {
    // Хранилище может быть недоступно в приватном режиме — не мешаем работе интерфейса.
  }
}

const initialToken = readStoredValue(TOKEN_STORAGE_KEY)
const initialEmail = readStoredValue(EMAIL_STORAGE_KEY)

const state = reactive({
  address: '',
  userEmail: initialEmail,
  token: initialToken,
  user: null,
  cartItems: [],
  searchQuery: '',
  activeModal: null,
  authMode: 'login',
})

let userRequest = null

const cartDetails = computed(() =>
  state.cartItems
    .map((item) => {
      const product = getProductById(item.productId)
      if (!product) return null

      return {
        productId: item.productId,
        quantity: item.quantity,
        product,
        total: product.price * item.quantity,
      }
    })
    .filter(Boolean),
)

const cartCount = computed(() =>
  cartDetails.value.reduce((sum, item) => sum + item.quantity, 0),
)

const cartTotal = computed(() =>
  cartDetails.value.reduce((sum, item) => sum + item.total, 0),
)

const hasAddress = computed(() => state.address.trim().length > 0)
const isAuthorized = computed(() => Boolean(state.token))
const currentUser = computed(() => state.user)

function persistSession(token, email) {
  state.token = token
  state.userEmail = email
  writeStoredValue(TOKEN_STORAGE_KEY, token)
  writeStoredValue(EMAIL_STORAGE_KEY, email)
}

function clearSession() {
  state.token = ''
  state.userEmail = ''
  state.user = null
  writeStoredValue(TOKEN_STORAGE_KEY, '')
  writeStoredValue(EMAIL_STORAGE_KEY, '')
}

async function fetchUserProfile({ force = false } = {}) {
  if (!state.token) return null
  if (state.user && !force) return state.user
  if (userRequest) return userRequest

  userRequest = fetchCurrentUser({ email: state.userEmail })
    .then((response) => {
      state.user = response.user
      return response.user
    })
    .finally(() => {
      userRequest = null
    })

  return userRequest
}

async function authorize({ mode, email, password }) {
  const payload = { email: email.trim(), password }
  const response = mode === 'register' ? await signUp(payload) : await signIn(payload)

  persistSession(response.token, email.trim())
  state.user = response.user

  return response.user
}

export function useShopStore() {
  function openModal(modalName) {
    state.activeModal = modalName
  }

  function openAuth(mode = 'login') {
    state.authMode = mode === 'register' ? 'register' : 'login'
    state.activeModal = 'auth'
  }

  function closeModal() {
    state.activeModal = null
  }

  function setAddress(address) {
    state.address = address
  }

  function setSearchQuery(query) {
    state.searchQuery = query
  }

  function getCartQuantity(productId) {
    const item = state.cartItems.find((cartItem) => cartItem.productId === productId)
    return item?.quantity ?? 0
  }

  function addToCart(productId, quantity = 1) {
    if (quantity < 1) return

    const existingItem = state.cartItems.find((item) => item.productId === productId)
    if (existingItem) {
      existingItem.quantity += quantity
      return
    }

    state.cartItems.push({ productId, quantity })
  }

  function setCartQuantity(productId, quantity) {
    if (quantity < 1) {
      removeFromCart(productId)
      return
    }

    const existingItem = state.cartItems.find((item) => item.productId === productId)
    if (existingItem) {
      existingItem.quantity = quantity
      return
    }

    state.cartItems.push({ productId, quantity })
  }

  function incrementCartItem(productId) {
    const existingItem = state.cartItems.find((item) => item.productId === productId)
    if (existingItem) {
      existingItem.quantity += 1
      return
    }

    state.cartItems.push({ productId, quantity: 1 })
  }

  function decrementCartItem(productId) {
    const existingItem = state.cartItems.find((item) => item.productId === productId)
    if (!existingItem) return

    if (existingItem.quantity <= 1) {
      removeFromCart(productId)
      return
    }

    existingItem.quantity -= 1
  }

  function removeFromCart(productId) {
    const index = state.cartItems.findIndex((item) => item.productId === productId)
    if (index !== -1) {
      state.cartItems.splice(index, 1)
    }
  }

  function clearCart() {
    state.cartItems.splice(0, state.cartItems.length)
  }

  return {
    state,
    cartDetails,
    cartCount,
    cartTotal,
    hasAddress,
    isAuthorized,
    currentUser,
    openModal,
    openAuth,
    closeModal,
    setAddress,
    setSearchQuery,
    getCartQuantity,
    addToCart,
    setCartQuantity,
    incrementCartItem,
    decrementCartItem,
    removeFromCart,
    clearCart,
    authorize,
    fetchUserProfile,
    clearSession,
  }
}
