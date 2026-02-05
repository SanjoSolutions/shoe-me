"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react"
import type { CartWithItems } from "@/lib/types/shop"
import {
  getCart,
  addToCart as addToCartAction,
  updateCartItem as updateCartItemAction,
  removeCartItem as removeCartItemAction,
} from "@/actions/cart"

interface CartContextType {
  cart: CartWithItems | null
  isLoading: boolean
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  refreshCart: () => Promise<void>
  addToCart: (variantId: string, quantity?: number) => Promise<{ error?: string }>
  updateQuantity: (itemId: string, quantity: number) => Promise<{ error?: string }>
  removeItem: (itemId: string) => Promise<{ error?: string }>
  itemCount: number
  subtotal: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartWithItems | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isOpen, setIsOpen] = useState(false)

  const refreshCart = useCallback(async () => {
    try {
      const cartData = await getCart()
      setCart(cartData)
    } catch (error) {
      console.error("Error refreshing cart:", error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  const openCart = () => setIsOpen(true)
  const closeCart = () => setIsOpen(false)
  const toggleCart = () => setIsOpen((prev) => !prev)

  const addToCart = async (variantId: string, quantity = 1) => {
    const result = await addToCartAction(variantId, quantity)
    if (result.success) {
      await refreshCart()
      openCart()
    }
    return { error: result.error }
  }

  const updateQuantity = async (itemId: string, quantity: number) => {
    const result = await updateCartItemAction(itemId, quantity)
    if (result.success) {
      await refreshCart()
    }
    return { error: result.error }
  }

  const removeItem = async (itemId: string) => {
    const result = await removeCartItemAction(itemId)
    if (result.success) {
      await refreshCart()
    }
    return { error: result.error }
  }

  const itemCount =
    cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0

  const subtotal =
    cart?.items?.reduce((sum, item) => {
      const price = item.variant?.product?.price || 0
      return sum + price * item.quantity
    }, 0) || 0

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isOpen,
        openCart,
        closeCart,
        toggleCart,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
