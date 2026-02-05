"use server"

import { stripe } from "@/lib/stripe"
import { createClient } from "@/lib/supabase/server"
import { getCart, clearCart } from "./cart"
import { getCartSessionId } from "@/lib/cart"
import type { Address } from "@/lib/types/shop"
import { redirect } from "next/navigation"

interface CheckoutResult {
  success?: boolean
  error?: string
  url?: string
}

export async function createProductCheckoutSession(
  shippingAddress: Address,
  billingAddress?: Address,
  email?: string
): Promise<CheckoutResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get current cart
  const cart = await getCart()

  if (!cart || !cart.items || cart.items.length === 0) {
    return { error: "Cart is empty" }
  }

  // Verify all items are still in stock
  for (const item of cart.items) {
    if (!item.variant || item.variant.stock_quantity < item.quantity) {
      return {
        error: `Not enough stock for ${item.variant?.product?.name || "item"}`,
      }
    }
  }

  // Get email from user or require it for guest
  const customerEmail = user?.email || email
  if (!customerEmail) {
    return { error: "Email is required for checkout" }
  }

  // Create line items for Stripe
  const lineItems = cart.items.map((item) => ({
    price_data: {
      currency: "usd",
      product_data: {
        name: item.variant!.product!.name,
        description: `Size: ${item.variant!.size}, Color: ${item.variant!.color}`,
        images: item.variant!.product!.images?.slice(0, 1) || [],
      },
      unit_amount: item.variant!.product!.price,
    },
    quantity: item.quantity,
  }))

  // Calculate shipping (free over $100)
  const subtotal = cart.items.reduce((sum, item) => {
    return sum + (item.variant?.product?.price || 0) * item.quantity
  }, 0)
  const shippingCost = subtotal >= 10000 ? 0 : 999

  // Get session ID for guest carts
  const sessionId = await getCartSessionId()

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      shipping_options:
        shippingCost > 0
          ? [
              {
                shipping_rate_data: {
                  type: "fixed_amount",
                  fixed_amount: {
                    amount: shippingCost,
                    currency: "usd",
                  },
                  display_name: "Standard Shipping",
                  delivery_estimate: {
                    minimum: {
                      unit: "business_day",
                      value: 5,
                    },
                    maximum: {
                      unit: "business_day",
                      value: 7,
                    },
                  },
                },
              },
            ]
          : [
              {
                shipping_rate_data: {
                  type: "fixed_amount",
                  fixed_amount: {
                    amount: 0,
                    currency: "usd",
                  },
                  display_name: "Free Shipping",
                  delivery_estimate: {
                    minimum: {
                      unit: "business_day",
                      value: 5,
                    },
                    maximum: {
                      unit: "business_day",
                      value: 7,
                    },
                  },
                },
              },
            ],
      customer_email: customerEmail,
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/checkout/cancel`,
      metadata: {
        cartId: cart.id,
        userId: user?.id || "",
        sessionId: sessionId,
        shippingAddress: JSON.stringify(shippingAddress),
        billingAddress: billingAddress
          ? JSON.stringify(billingAddress)
          : JSON.stringify(shippingAddress),
        type: "product_checkout",
      },
    })

    if (session.url) {
      redirect(session.url)
    }

    return { success: true, url: session.url || undefined }
  } catch (error) {
    console.error("Stripe Checkout Error:", error)
    return { error: "Failed to create checkout session" }
  }
}

export async function getCheckoutSession(sessionId: string) {
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items", "payment_intent"],
    })
    return session
  } catch (error) {
    console.error("Error retrieving checkout session:", error)
    return null
  }
}
