import { computed, reactive } from 'vue'
import { getProductById } from '@/services/catalogData'

const state = reactive({
  address: '',
  userPhone: '',
  cartItems: [],
  searchQuery: '',
  activeModal: null,
})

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
const isAuthorized = computed(() => state.userPhone.trim().length > 0)
const cartIsVisible = computed(() => hasAddress.value && cartDetails.value.length > 0)

export function useShopStore() {
  function openModal(modalName) {
    state.activeModal = modalName
  }

  function closeModal() {
    state.activeModal = null
  }

  function setAddress(address) {
    state.address = address
  }

  function setUserPhone(phone) {
    state.userPhone = phone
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
    cartIsVisible,
    openModal,
    closeModal,
    setAddress,
    setUserPhone,
    setSearchQuery,
    getCartQuantity,
    addToCart,
    setCartQuantity,
    incrementCartItem,
    decrementCartItem,
    removeFromCart,
    clearCart,
  }
}
