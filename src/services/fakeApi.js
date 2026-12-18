import { CATEGORIES, PRODUCTS } from '@/services/catalogData'
import { COURIER_ORDERS, COURIER_PROFILE } from '@/services/courierData'

const FAKE_RESPONSE_DELAY = 250

const MOCK_ORDERS = [
  {
    id: 'VM-846213',
    date: '12 декабря 2026',
    status: 'Доставлен',
    address: 'Москва, ул. Лесная, д. 12, кв. 34',
    items: [
      {
        id: 'milk',
        name: 'Молоко Домик в деревне, 2,5%, пастеризованное',
        quantity: 2,
        price: 109,
      },
      {
        id: 'bread-derevensky',
        name: 'Хлеб Буланже профессиональ Русь, Деревенский',
        quantity: 1,
        price: 99,
      },
      {
        id: 'tomatoes',
        name: 'Красные томаты Экокультура, Тоскана, коктейльные, сливовидные',
        quantity: 1,
        price: 249,
      },
    ],
    total: 566,
  },
  {
    id: 'VM-731904',
    date: '28 ноября 2026',
    status: 'Доставлен',
    address: 'Москва, ул. Лесная, д. 12, кв. 34',
    items: [
      {
        id: 'cutlets',
        name: 'Котлеты Мираторг, из мраморной говядины, охлаждённые',
        quantity: 1,
        price: 389,
      },
      {
        id: 'buckwheat',
        name: 'Гречневая крупа Самокат, ядрица, пропаренная',
        quantity: 2,
        price: 79,
      },
      {
        id: 'sour-cream',
        name: 'Сметана Чабан, 15%',
        quantity: 1,
        price: 129,
      },
    ],
    total: 676,
  },
  {
    id: 'VM-615287',
    date: '9 ноября 2026',
    status: 'Доставлен',
    address: 'Москва, ул. Лесная, д. 12, кв. 34',
    items: [
      {
        id: 'plombir-backpack',
        name: 'Пломбир Самокат, c вишнёвым вкусом, в форме рюкзака',
        quantity: 1,
        price: 189,
      },
      {
        id: 'lemonade',
        name: 'Яблочно-грушевый лимонад Самокат, с газом',
        quantity: 2,
        price: 99,
      },
      {
        id: 'lays',
        name: 'Чипсы Lay’s, красная икра и масло',
        quantity: 1,
        price: 139,
      },
    ],
    total: 526,
  },
]

const MOCK_USERS = [
  {
    id: 'user-1',
    name: 'Алексей Смирнов',
    phone: '',
    orders: MOCK_ORDERS,
  },
  {
    id: 'user-2',
    name: 'Мария Ковалёва',
    phone: '+7 (900) 111-22-33',
    orders: [
      {
        id: 'VM-580142',
        date: '3 ноября 2026',
        status: 'Доставлен',
        address: 'Москва, ул. Садовая, д. 7, кв. 18',
        items: [
          {
            id: 'ciabatta',
            name: 'Пшеничная чиабатта Черёмушки',
            quantity: 2,
            price: 89,
          },
          {
            id: 'chocolate-butter',
            name: 'Сливочное масло Рогачевъ, 62%, шоколадное, ГОСТ',
            quantity: 1,
            price: 149,
          },
        ],
        total: 327,
      },
    ],
  },
]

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

export function fetchUsers(phone = '') {
  const normalizedPhone = phone.trim()
  const users = MOCK_USERS.map((user, index) => ({
    ...user,
    phone: index === 0 ? normalizedPhone : user.phone,
    orders: user.orders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({ ...item })),
    })),
  }))

  return fakeResponse({ users }, 450)
}

export function fetchCatalog() {
  return fakeResponse({
    categories: CATEGORIES,
    products: PRODUCTS,
  })
}

export function fetchCourierOrders() {
  return fakeResponse({
    courier: COURIER_PROFILE,
    orders: COURIER_ORDERS,
  })
}

export function takeCourierOrder(orderId) {
  return fakeResponse({ orderId })
}

export function releaseCourierOrder(orderId) {
  return fakeResponse({ orderId })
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
