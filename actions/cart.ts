"use server"

import { createClient } from "@/lib/supabase/server"
import { getCartSessionId } from "@/lib/cart"
import type { CartWithItems, CartItemWithDetails } from "@/lib/types/shop"
import { revalidatePath } from "next/cache"

interface CartActionResult {
  success?: boolean
  error?: string
  cart?: CartWithItems
}

async function getOrCreateCart(): Promise<string | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    // Check for existing user cart
    const { data: existingCart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single()

    if (existingCart) {
      return existingCart.id
    }

    // Create new user cart
    const { data: newCart, error } = await supabase
      .from("carts")
      .insert({ user_id: user.id })
      .select("id")
      .single()

    if (error) {
      console.error("Error creating user cart:", error)
      return null
    }

    return newCart.id
  } else {
    // Guest cart using session_id
    const sessionId = await getCartSessionId()

    // Check for existing guest cart
    const { data: existingCart } = await supabase
      .from("carts")
      .select("id")
      .eq("session_id", sessionId)
      .single()

    if (existingCart) {
      return existingCart.id
    }

    // Create new guest cart
    const { data: newCart, error } = await supabase
      .from("carts")
      .insert({ session_id: sessionId })
      .select("id")
      .single()

    if (error) {
      console.error("Error creating guest cart:", error)
      return null
    }

    return newCart.id
  }
}

export async function getCart(): Promise<CartWithItems | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let cartQuery = supabase
    .from("carts")
    .select(`
      *,
      items:cart_items(
        *,
        variant:product_variants(
          *,
          product:products(*)
        )
      )
    `)

  if (user) {
    cartQuery = cartQuery.eq("user_id", user.id)
  } else {
    const sessionId = await getCartSessionId()
    cartQuery = cartQuery.eq("session_id", sessionId)
  }

  const { data: cart, error } = await cartQuery.single()

  if (error || !cart) {
    return null
  }

  // Transform the data to match our types
  const cartWithItems: CartWithItems = {
    id: cart.id,
    created_at: cart.created_at,
    user_id: cart.user_id,
    session_id: cart.session_id,
    expires_at: cart.expires_at,
    items: (cart.items || []).map((item: CartItemWithDetails) => ({
      id: item.id,
      cart_id: item.cart_id,
      variant_id: item.variant_id,
      quantity: item.quantity,
      created_at: item.created_at,
      updated_at: item.updated_at,
      variant: item.variant,
    })),
  }

  return cartWithItems
}

export async function addToCart(
  variantId: string,
  quantity: number = 1
): Promise<CartActionResult> {
  const supabase = await createClient()

  // Verify variant exists and has stock
  const { data: variant, error: variantError } = await supabase
    .from("product_variants")
    .select("id, stock_quantity")
    .eq("id", variantId)
    .eq("is_active", true)
    .single()

  if (variantError || !variant) {
    return { error: "Product variant not found" }
  }

  if (variant.stock_quantity < quantity) {
    return { error: "Not enough stock available" }
  }

  // Get or create cart
  const cartId = await getOrCreateCart()
  if (!cartId) {
    return { error: "Failed to create cart" }
  }

  // Check if item already exists in cart
  const { data: existingItem } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("cart_id", cartId)
    .eq("variant_id", variantId)
    .single()

  if (existingItem) {
    // Update quantity
    const newQuantity = existingItem.quantity + quantity
    if (newQuantity > variant.stock_quantity) {
      return { error: "Not enough stock available" }
    }

    const { error: updateError } = await supabase
      .from("cart_items")
      .update({ quantity: newQuantity })
      .eq("id", existingItem.id)

    if (updateError) {
      console.error("Error updating cart item:", updateError)
      return { error: "Failed to update cart" }
    }
  } else {
    // Insert new item
    const { error: insertError } = await supabase
      .from("cart_items")
      .insert({
        cart_id: cartId,
        variant_id: variantId,
        quantity,
      })

    if (insertError) {
      console.error("Error adding to cart:", insertError)
      return { error: "Failed to add to cart" }
    }
  }

  revalidatePath("/", "layout")
  return { success: true }
}

export async function updateCartItem(
  itemId: string,
  quantity: number
): Promise<CartActionResult> {
  const supabase = await createClient()

  if (quantity <= 0) {
    return removeCartItem(itemId)
  }

  // Get the cart item with variant info
  const { data: item, error: itemError } = await supabase
    .from("cart_items")
    .select(`
      id,
      variant_id,
      variant:product_variants(stock_quantity)
    `)
    .eq("id", itemId)
    .single()

  if (itemError || !item) {
    return { error: "Cart item not found" }
  }

  // Supabase returns joined data as an object (or null)
  const variantData = item.variant as { stock_quantity: number } | { stock_quantity: number }[] | null
  const variant = Array.isArray(variantData) ? variantData[0] : variantData
  if (!variant || quantity > variant.stock_quantity) {
    return { error: "Not enough stock available" }
  }

  const { error: updateError } = await supabase
    .from("cart_items")
    .update({ quantity })
    .eq("id", itemId)

  if (updateError) {
    console.error("Error updating cart item:", updateError)
    return { error: "Failed to update cart" }
  }

  revalidatePath("/", "layout")
  return { success: true }
}

export async function removeCartItem(itemId: string): Promise<CartActionResult> {
  const supabase = await createClient()

  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", itemId)

  if (error) {
    console.error("Error removing cart item:", error)
    return { error: "Failed to remove item" }
  }

  revalidatePath("/", "layout")
  return { success: true }
}

export async function clearCart(): Promise<CartActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let cartQuery = supabase.from("carts").select("id")

  if (user) {
    cartQuery = cartQuery.eq("user_id", user.id)
  } else {
    const sessionId = await getCartSessionId()
    cartQuery = cartQuery.eq("session_id", sessionId)
  }

  const { data: cart } = await cartQuery.single()

  if (!cart) {
    return { success: true }
  }

  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("cart_id", cart.id)

  if (error) {
    console.error("Error clearing cart:", error)
    return { error: "Failed to clear cart" }
  }

  revalidatePath("/", "layout")
  return { success: true }
}

export async function mergeGuestCart(): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return

  const sessionId = await getCartSessionId()

  // Get guest cart
  const { data: guestCart } = await supabase
    .from("carts")
    .select(`
      id,
      items:cart_items(variant_id, quantity)
    `)
    .eq("session_id", sessionId)
    .single()

  if (!guestCart || !guestCart.items || guestCart.items.length === 0) {
    return
  }

  // Get or create user cart
  let userCartId: string

  const { data: existingUserCart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .single()

  if (existingUserCart) {
    userCartId = existingUserCart.id
  } else {
    const { data: newCart, error } = await supabase
      .from("carts")
      .insert({ user_id: user.id })
      .select("id")
      .single()

    if (error || !newCart) {
      console.error("Error creating user cart for merge:", error)
      return
    }
    userCartId = newCart.id
  }

  // Merge items
  for (const item of guestCart.items) {
    const guestItem = item as { variant_id: string; quantity: number }

    // Check if item already in user cart
    const { data: existingItem } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("cart_id", userCartId)
      .eq("variant_id", guestItem.variant_id)
      .single()

    if (existingItem) {
      // Update quantity
      await supabase
        .from("cart_items")
        .update({ quantity: existingItem.quantity + guestItem.quantity })
        .eq("id", existingItem.id)
    } else {
      // Insert new item
      await supabase
        .from("cart_items")
        .insert({
          cart_id: userCartId,
          variant_id: guestItem.variant_id,
          quantity: guestItem.quantity,
        })
    }
  }

  // Delete guest cart
  await supabase.from("carts").delete().eq("id", guestCart.id)

  revalidatePath("/", "layout")
}

export async function getCartItemCount(): Promise<number> {
  const cart = await getCart()
  if (!cart || !cart.items) return 0
  return cart.items.reduce((sum, item) => sum + item.quantity, 0)
}
