export enum OrderStatus {
  Pending = 'pending',
  Paid = 'paid',
  Processing = 'processing',
  Shipped = 'shipped',
  Delivered = 'delivered',
  Cancelled = 'cancelled'
}

export enum PaymentStatus {
  Pending = 'pending',
  Authorized = 'authorized',
  Paid = 'paid',
  Failed = 'failed',
  Refunded = 'refunded'
}
