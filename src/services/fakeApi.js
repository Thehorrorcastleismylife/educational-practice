const FAKE_RESPONSE_DELAY = 250

function fakeResponse(payload) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ ok: true, ...payload }), FAKE_RESPONSE_DELAY)
  })
}

export function saveDeliveryAddress(address) {
  return fakeResponse({ address })
}

export function signInByPhone(phone) {
  return fakeResponse({ phone })
}
