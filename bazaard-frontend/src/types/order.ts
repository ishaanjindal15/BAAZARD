export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'
export type PaymentStatus = 'Pending' | 'Paid' | 'Failed'

export interface OrderItem {
  product: string
  name: string
  quantity: number
  price: number
  subtotal: number
}

export interface Order {
  id?: string
  _id?: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  items: OrderItem[]
  totalAmount: number
  status: OrderStatus
  paymentStatus?: PaymentStatus
  createdAt?: string
  updatedAt?: string
}

export interface OrderListResponse {
  orders: Order[]
  total: number
  page: number
  pages: number
  limit: number
}
