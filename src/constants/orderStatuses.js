export const ORDER_STATUSES = {
  new: {
    label: 'Новый',
    description: 'Заказ создан и ожидает обработки',
    tone: 'brand',
  },
  processing: {
    label: 'В работе',
    description: 'Заказ собирается на складе',
    tone: 'warning',
  },
  delivering: {
    label: 'В доставке',
    description: 'Курьер уже везёт заказ клиенту',
    tone: 'info',
  },
  delivered: {
    label: 'Доставлен',
    description: 'Заказ получен клиентом',
    tone: 'success',
  },
  cancelled: {
    label: 'Отменён',
    description: 'Заказ отменён администратором',
    tone: 'danger',
  },
}

export const ORDER_STATUS_OPTIONS = Object.entries(ORDER_STATUSES).map(([value, meta]) => ({
  value,
  ...meta,
}))

export const ORDER_STATUS_TRANSITIONS = {
  new: ['processing', 'cancelled'],
  processing: ['delivering', 'cancelled'],
  delivering: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
}

export const COURIER_ORDER_STATUSES = {
  available: {
    label: 'Доступен',
    tone: 'success',
  },
  in_progress: {
    label: 'В работе',
    tone: 'brand',
  },
  delivered: {
    label: 'Доставлено',
    tone: 'info',
  },
}

export function getOrderStatusLabel(status) {
  return ORDER_STATUSES[status]?.label ?? status
}

export function getOrderStatusTone(status) {
  return ORDER_STATUSES[status]?.tone ?? 'neutral'
}

export function getNextOrderStatuses(status) {
  return ORDER_STATUS_TRANSITIONS[status] ?? []
}

export function canTransitionOrderStatus(fromStatus, toStatus) {
  return getNextOrderStatuses(fromStatus).includes(toStatus)
}

export function getCourierStatusLabel(status) {
  return COURIER_ORDER_STATUSES[status]?.label ?? status
}

export function getCourierStatusTone(status) {
  return COURIER_ORDER_STATUSES[status]?.tone ?? 'neutral'
}
