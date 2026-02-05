// Product types
export type ProductCategory =
  | "sneakers"
  | "boots"
  | "sandals"
  | "formal"
  | "athletic"

export interface Product {
  id: string
  created_at: string
  name: string
  description: string | null
  price: number // in cents
  category: ProductCategory
  brand: string
  images: string[]
  is_active: boolean
}

export interface ProductVariant {
  id: string
  product_id: string
  size: string
  color: string
  sku: string
  stock_quantity: number
  is_active: boolean
  created_at: string
}

export interface ProductWithVariants extends Product {
  variants: ProductVariant[]
}

// Cart types
export interface Cart {
  id: string
  created_at: string
  user_id: string | null
  session_id: string | null
  expires_at: string
}

export interface CartItem {
  id: string
  cart_id: string
  variant_id: string
  quantity: number
  created_at: string
  updated_at: string
}

export interface CartItemWithDetails extends CartItem {
  variant: ProductVariant & {
    product: Product
  }
}

export interface CartWithItems extends Cart {
  items: CartItemWithDetails[]
}

// Order types
export type OrderStatus =
  | "pending"
  | "paid"
  | "shipped"
  | "delivered"
  | "cancelled"

export interface Address {
  name: string
  line1: string
  line2?: string
  city: string
  state: string
  postal_code: string
  country: string
  phone?: string
}

export interface Order {
  id: string
  created_at: string
  updated_at: string
  user_id: string | null
  email: string
  status: OrderStatus
  stripe_payment_intent_id: string | null
  stripe_checkout_session_id: string | null
  shipping_address: Address
  billing_address: Address | null
  subtotal: number // in cents
  shipping_cost: number // in cents
  tax: number // in cents
  total: number // in cents
}

export interface OrderItem {
  id: string
  order_id: string
  variant_id: string | null
  product_name: string
  variant_info: string // "Size 10, Black"
  quantity: number
  unit_price: number // in cents
  created_at: string
}

export interface OrderWithItems extends Order {
  items: OrderItem[]
}

// Filter types for product listing
export interface ProductFilters {
  category?: ProductCategory
  brand?: string
  minPrice?: number
  maxPrice?: number
  size?: string
  color?: string
  search?: string
}

// Pagination types
export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// Utility types
export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100)
}

export function formatPriceWithLocale(
  cents: number,
  locale: string,
  currency: string = "USD"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(cents / 100)
}
