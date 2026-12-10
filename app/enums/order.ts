export enum OrderStatus {
  Pending = 'pending',
  Confirmed = 'confirmed',
  Paid = 'paid',
  Processing = 'processing',
  Shipped = 'shipped',
  Delivered = 'delivered',
  Cancelled = 'cancelled',
  Refunded = 'refunded'
}

export enum PaymentStatus {
  Pending = 'pending',
  Authorized = 'authorized',
  Paid = 'paid',
  Failed = 'failed',
  Refunded = 'refunded'
}

export enum PaymentProvider {
  SimulatedCard = 'simulated_card',
  SimulatedCod = 'simulated_cod'
}
