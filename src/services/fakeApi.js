import { CATEGORIES, PRODUCTS } from '@/services/catalogData'

const FAKE_RESPONSE_DELAY = 250

function fakeResponse(payload, delay = FAKE_RESPONSE_DELAY) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ ok: true, ...payload }), delay)
  })
}

export function saveDeliveryAddress(address) {
  return fakeResponse({ address })
}

export function signInByPhone(phone) {
  return fakeResponse({ phone })
}

export function fetchCatalog() {
  return fakeResponse({
    categories: CATEGORIES,
    products: PRODUCTS,
  })
}

export function checkoutOrder({ address, phone, items, total }) {
  const orderId = `VM-${Date.now().toString().slice(-6)}`

  return fakeResponse(
    {
      orderId,
      order: {
        address,
        phone,
        items,
        total,
      },
    },
    600,
  )
}
