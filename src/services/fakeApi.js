import { CATEGORIES, PRODUCTS } from '@/services/catalogData'
import { COURIER_ORDERS, COURIER_PROFILE } from '@/services/courierData'

const FAKE_RESPONSE_DELAY = 250

const COURIERS = [
  {
    id: 'courier-1',
    name: 'Артём Соколов',
    phone: '+7 916 204-18-53',
    transport: 'Велосипед',
    status: 'online',
    activeOrders: 1,
  },
  {
    id: 'courier-2',
    name: 'Илья Петров',
    phone: '+7 903 555-14-22',
    transport: 'Пешком',
    status: 'online',
    activeOrders: 0,
  },
  {
    id: 'courier-3',
    name: 'Ольга Смирнова',
    phone: '+7 985 770-31-09',
    transport: 'Самокат',
    status: 'offline',
    activeOrders: 0,
  },
]

const MOCK_ORDERS = [
  {
    id: 'VM-846213',
    number: 'VM-846213',
    userId: 'user-1',
    date: '12 декабря 2026',
    createdAt: '2026-12-12T11:20:00+03:00',
    status: 'delivered',
    address: 'Москва, ул. Лесная, д. 12, кв. 34',
    comment: 'Позвонить за 10 минут до прибытия',
    customer: {
      name: 'Алексей Смирнов',
      phone: '+7 900 123-45-67',
    },
    courier: {
      id: 'courier-1',
      name: 'Артём Соколов',
      phone: '+7 916 204-18-53',
    },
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
    cancelReason: '',
  },
  {
    id: 'VM-731904',
    number: 'VM-731904',
    userId: 'user-1',
    date: '28 ноября 2026',
    createdAt: '2026-11-28T18:05:00+03:00',
    status: 'delivered',
    address: 'Москва, ул. Лесная, д. 12, кв. 34',
    comment: '',
    customer: {
      name: 'Алексей Смирнов',
      phone: '+7 900 123-45-67',
    },
    courier: {
      id: 'courier-2',
      name: 'Илья Петров',
      phone: '+7 903 555-14-22',
    },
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
    cancelReason: '',
  },
  {
    id: 'VM-615287',
    number: 'VM-615287',
    userId: 'user-1',
    date: '9 ноября 2026',
    createdAt: '2026-11-09T09:45:00+03:00',
    status: 'cancelled',
    address: 'Москва, ул. Лесная, д. 12, кв. 34',
    comment: 'Оставить у двери',
    customer: {
      name: 'Алексей Смирнов',
      phone: '+7 900 123-45-67',
    },
    courier: null,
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
    ],
    total: 387,
    cancelReason: 'Клиент передумал и попросил отменить заказ',
  },
  {
    id: 'VM-580142',
    number: 'VM-580142',
    userId: 'user-2',
    date: '3 ноября 2026',
    createdAt: '2026-11-03T14:10:00+03:00',
    status: 'delivered',
    address: 'Москва, ул. Садовая, д. 7, кв. 18',
    comment: '',
    customer: {
      name: 'Мария Ковалёва',
      phone: '+7 (900) 111-22-33',
    },
    courier: {
      id: 'courier-1',
      name: 'Артём Соколов',
      phone: '+7 916 204-18-53',
    },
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
    cancelReason: '',
  },
  {
    id: 'VM-902411',
    number: 'VM-902411',
    userId: 'user-1',
    date: '18 декабря 2026',
    createdAt: '2026-12-18T10:15:00+03:00',
    status: 'new',
    address: 'Москва, ул. Лесная, д. 12, кв. 34',
    comment: 'Позвонить у подъезда',
    customer: {
      name: 'Алексей Смирнов',
      phone: '+7 900 123-45-67',
    },
    courier: null,
    items: [
      {
        id: 'blin-cezar',
        name: 'Блин цезарь Creative Kitchen',
        quantity: 1,
        price: 189,
      },
      {
        id: 'olivie',
        name: 'Оливье Creative Kitchen, с колбасой',
        quantity: 1,
        price: 149,
      },
    ],
    total: 338,
    cancelReason: '',
  },
  {
    id: 'VM-902412',
    number: 'VM-902412',
    userId: 'user-2',
    date: '18 декабря 2026',
    createdAt: '2026-12-18T11:40:00+03:00',
    status: 'processing',
    address: 'Москва, ул. Садовая, д. 7, кв. 18',
    comment: '',
    customer: {
      name: 'Мария Ковалёва',
      phone: '+7 (900) 111-22-33',
    },
    courier: null,
    items: [
      {
        id: 'milk',
        name: 'Молоко Домик в деревне, 2,5%, пастеризованное',
        quantity: 1,
        price: 109,
      },
      {
        id: 'ciabatta',
        name: 'Пшеничная чиабатта Черёмушки',
        quantity: 2,
        price: 89,
      },
    ],
    total: 287,
    cancelReason: '',
  },
  {
    id: 'VM-902413',
    number: 'VM-902413',
    userId: 'user-1',
    date: '18 декабря 2026',
    createdAt: '2026-12-18T12:25:00+03:00',
    status: 'delivering',
    address: 'Москва, ул. Лесная, д. 12, кв. 34',
    comment: 'Домофон 34',
    customer: {
      name: 'Алексей Смирнов',
      phone: '+7 900 123-45-67',
    },
    courier: {
      id: 'courier-1',
      name: 'Артём Соколов',
      phone: '+7 916 204-18-53',
    },
    items: [
      {
        id: 'tomatoes',
        name: 'Красные томаты Экокультура, Тоскана, коктейльные, сливовидные',
        quantity: 1,
        price: 249,
      },
      {
        id: 'cucumber',
        name: 'Огурец, среднеплодный, 1 шт.',
        quantity: 2,
        price: 39,
      },
    ],
    total: 327,
    cancelReason: '',
  },
  {
    id: 'VM-902414',
    number: 'VM-902414',
    userId: 'user-2',
    date: '19 декабря 2026',
    createdAt: '2026-12-19T08:05:00+03:00',
    status: 'new',
    address: 'Москва, ул. Садовая, д. 7, кв. 18',
    comment: 'Позвонить за 5 минут',
    customer: {
      name: 'Мария Ковалёва',
      phone: '+7 (900) 111-22-33',
    },
    courier: null,
    items: [
      {
        id: 'roll-tempura',
        name: 'Ролл темпура Самокат, с крабовым мясом',
        quantity: 1,
        price: 229,
      },
    ],
    total: 229,
    cancelReason: '',
  },
]

const MOCK_USERS = [
  {
    id: 'user-1',
    name: 'Алексей Смирнов',
    email: 'alexey@example.com',
    phone: '+7 900 123-45-67',
    address: 'Москва, ул. Лесная, д. 12, кв. 34',
    role: 'client',
  },
  {
    id: 'user-2',
    name: 'Мария Ковалёва',
    email: 'maria@example.com',
    phone: '+7 (900) 111-22-33',
    address: 'Москва, ул. Садовая, д. 7, кв. 18',
    role: 'client',
  },
  {
    id: 'admin-1',
    name: 'Ирина Волкова',
    email: 'admin@vkusnost.ru',
    phone: '+7 495 120-45-90',
    address: 'Москва, ул. Центральная, д. 1',
    role: 'admin',
  },
  {
    id: 'courier-user-1',
    name: 'Артём Соколов',
    email: 'courier@vkusnost.ru',
    phone: '+7 916 204-18-53',
    address: 'Москва, ул. Молодёжная, д. 15, кв. 2',
    role: 'courier',
  },
]

const ADMIN_PRODUCTS = PRODUCTS.map((product, index) => ({
  ...product,
  active: index % 7 !== 0,
  stockStatus: index % 7 === 0 ? 'out_of_stock' : 'in_stock',
}))

let adminProducts = ADMIN_PRODUCTS.map((product) => ({ ...product }))
let adminOrders = MOCK_ORDERS.map(cloneOrder)
let productSequence = adminProducts.length + 1

function cloneOrder(order) {
  return {
    ...order,
    customer: order.customer ? { ...order.customer } : null,
    courier: order.courier ? { ...order.courier } : null,
    items: Array.isArray(order.items) ? order.items.map((item) => ({ ...item })) : [],
  }
}

function cloneUser(user) {
  return {
    ...user,
    orders: adminOrders
      .filter((order) => order.userId === user.id)
      .map(cloneOrder),
  }
}

function fakeResponse(payload, delay = FAKE_RESPONSE_DELAY) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ ok: true, ...payload }), delay)
  })
}

function pickUser(email = '') {
  const normalizedEmail = String(email).trim().toLowerCase()

  if (normalizedEmail) {
    const exactMatch = MOCK_USERS.find(
      (user) => user.email.toLowerCase() === normalizedEmail,
    )
    if (exactMatch) return exactMatch

    if (normalizedEmail.includes('admin')) {
      return MOCK_USERS.find((user) => user.role === 'admin') ?? MOCK_USERS[0]
    }

    if (normalizedEmail.includes('courier')) {
      return MOCK_USERS.find((user) => user.role === 'courier') ?? MOCK_USERS[0]
    }
  }

  return MOCK_USERS[0]
}

function createFakeToken(user) {
  return `fake-token-${user.id}-${Date.now()}`
}

function findAdminOrder(orderId) {
  return adminOrders.find((order) => order.id === orderId) ?? null
}

export function saveDeliveryAddress(address) {
  return fakeResponse({ address })
}

export function signInByPhone(phone) {
  return fakeResponse({ phone })
}

export function signIn({ email }) {
  const user = cloneUser(pickUser(email))

  return fakeResponse(
    {
      token: createFakeToken(user),
      user,
    },
    500,
  )
}

export function signUp({ email }) {
  const user = cloneUser(pickUser(email))

  return fakeResponse(
    {
      token: createFakeToken(user),
      user,
    },
    600,
  )
}

export function fetchCurrentUser({ email = '' } = {}) {
  const user = cloneUser(pickUser(email))

  return fakeResponse({ user }, 450)
}

export function fetchUsers(phone = '') {
  const normalizedPhone = phone.trim()
  const users = MOCK_USERS.map((user, index) => ({
    ...cloneUser(user),
    phone: index === 0 && normalizedPhone ? normalizedPhone : user.phone,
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
    courier: { ...COURIER_PROFILE },
    orders: COURIER_ORDERS.map((order) => ({ ...order })),
  })
}

export function takeCourierOrder(orderId) {
  const order = COURIER_ORDERS.find((item) => item.id === orderId)
  if (order && order.status === 'available') {
    order.status = 'assigned'
  }

  return fakeResponse({ orderId, order: order ? { ...order } : null })
}

export function startCourierOrder(orderId) {
  const order = COURIER_ORDERS.find((item) => item.id === orderId)
  if (order && order.status === 'assigned') {
    order.status = 'in_progress'
  }

  return fakeResponse({ orderId, order: order ? { ...order } : null })
}

export function completeCourierOrder(orderId) {
  const order = COURIER_ORDERS.find((item) => item.id === orderId)
  if (order && order.status === 'in_progress') {
    order.status = 'delivered'
  }

  return fakeResponse({ orderId, order: order ? { ...order } : null })
}

export function releaseCourierOrder(orderId) {
  const order = COURIER_ORDERS.find((item) => item.id === orderId)
  if (order && order.status === 'assigned') {
    order.status = 'available'
  }

  return fakeResponse({ orderId, order: order ? { ...order } : null })
}

export function fetchAdminStats() {
  const stats = {
    new: 0,
    processing: 0,
    delivering: 0,
    delivered: 0,
    cancelled: 0,
    total: adminOrders.length,
    revenue: 0,
  }

  for (const order of adminOrders) {
    if (stats[order.status] !== undefined) {
      stats[order.status] += 1
    }
    if (order.status !== 'cancelled') {
      stats.revenue += Number(order.total) || 0
    }
  }

  stats.inProgress = stats.processing + stats.delivering

  return fakeResponse({ stats }, 350)
}

export function fetchAdminOrders() {
  return fakeResponse({ orders: adminOrders.map(cloneOrder) }, 400)
}

export function fetchCouriers() {
  return fakeResponse({ couriers: COURIERS.map((courier) => ({ ...courier })) }, 300)
}

export function assignCourierToOrder(orderId, courierId) {
  const order = findAdminOrder(orderId)
  const courier = COURIERS.find((item) => item.id === courierId)

  if (!order) {
    return Promise.reject(new Error('Заказ не найден'))
  }

  if (!courier) {
    return Promise.reject(new Error('Курьер не найден'))
  }

  order.courier = {
    id: courier.id,
    name: courier.name,
    phone: courier.phone,
  }

  return fakeResponse({ order: cloneOrder(order) }, 350)
}

export function updateAdminOrderStatus(orderId, status) {
  const order = findAdminOrder(orderId)

  if (!order) {
    return Promise.reject(new Error('Заказ не найден'))
  }

  order.status = status

  if (status === 'cancelled') {
    order.cancelReason = order.cancelReason || 'Заказ отменён администратором'
  }

  return fakeResponse({ order: cloneOrder(order) }, 350)
}

export function cancelAdminOrder(orderId, reason) {
  const order = findAdminOrder(orderId)

  if (!order) {
    return Promise.reject(new Error('Заказ не найден'))
  }

  order.status = 'cancelled'
  order.cancelReason = String(reason).trim()

  return fakeResponse({ order: cloneOrder(order) }, 350)
}

export function fetchAdminProducts() {
  return fakeResponse(
    {
      products: adminProducts.map((product) => ({ ...product })),
    },
    400,
  )
}

export function createAdminProduct(payload) {
  const product = {
    id: `admin-product-${productSequence++}`,
    categoryId: payload.categoryId || 'ready-food',
    subcategoryId: payload.subcategoryId || 'all-ready-food',
    name: payload.name.trim(),
    unit: payload.unit?.trim() || '1 шт.',
    description: payload.description?.trim() || '',
    composition: payload.composition?.trim() || '',
    price: Number(payload.price),
    image: payload.image?.trim() || '',
    active: Boolean(payload.active),
    stockStatus: payload.active ? 'in_stock' : 'out_of_stock',
  }

  adminProducts = [product, ...adminProducts]

  return fakeResponse({ product: { ...product } }, 350)
}

export function updateAdminProduct(productId, payload) {
  const index = adminProducts.findIndex((product) => product.id === productId)

  if (index === -1) {
    return Promise.reject(new Error('Товар не найден'))
  }

  const currentProduct = adminProducts[index]
  const nextProduct = {
    ...currentProduct,
    ...payload,
    name: payload.name?.trim() ?? currentProduct.name,
    unit: payload.unit?.trim() || currentProduct.unit,
    description: payload.description?.trim() ?? currentProduct.description,
    price: payload.price !== undefined ? Number(payload.price) : currentProduct.price,
    image: payload.image?.trim() ?? currentProduct.image,
    active: payload.active !== undefined ? Boolean(payload.active) : currentProduct.active,
  }

  nextProduct.stockStatus = nextProduct.active ? 'in_stock' : 'out_of_stock'
  adminProducts[index] = nextProduct

  return fakeResponse({ product: { ...nextProduct } }, 350)
}

export function deleteAdminProduct(productId) {
  const index = adminProducts.findIndex((product) => product.id === productId)

  if (index === -1) {
    return Promise.reject(new Error('Товар не найден'))
  }

  adminProducts = adminProducts.filter((product) => product.id !== productId)

  return fakeResponse({ productId }, 300)
}

export function checkoutOrder({ address, phone, comment, items, total, userId = 'user-1', email = '' }) {
  const orderId = `VM-${Date.now().toString().slice(-6)}`
  const user = pickUser(email)
  const order = {
    id: orderId,
    number: orderId,
    userId: user.id || userId,
    date: '19 декабря 2026',
    createdAt: new Date().toISOString(),
    status: 'new',
    address,
    comment: comment?.trim() || '',
    customer: {
      name: user.name,
      phone: phone || user.phone,
    },
    courier: null,
    items: items.map((item) => ({
      id: item.productId || item.id,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
    })),
    total,
    cancelReason: '',
  }

  adminOrders = [order, ...adminOrders]

  return fakeResponse(
    {
      orderId,
      order: cloneOrder(order),
    },
    600,
  )
}
