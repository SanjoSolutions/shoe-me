import { stripe } from "@/lib/stripe"
import { createAdminClient } from "@/lib/supabase/admin"
import { headers } from "next/headers"
import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import type { Address } from "@/lib/types/shop"

export async function POST(req: NextRequest) {
  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get("Stripe-Signature") as string

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error: unknown) {
    console.error("Webhook signature verification failed.", error)
    return new NextResponse("Webhook error", { status: 400 })
  }

  const supabase = createAdminClient()

  const session = event.data.object as
    | Stripe.Checkout.Session
    | Stripe.Subscription

  if (event.type === "checkout.session.completed") {
    const checkoutSession = session as Stripe.Checkout.Session

    // Handle product checkout (e-commerce)
    if (checkoutSession.metadata?.type === "product_checkout") {
      await handleProductCheckout(supabase, checkoutSession)
    }
    // Handle organization subscription checkout
    else if (checkoutSession.metadata?.orgId) {
      const orgId = checkoutSession.metadata.orgId
      await supabase
        .from("organizations")
        .update({
          stripe_customer_id: checkoutSession.customer as string,
          stripe_subscription_id: checkoutSession.subscription as string,
          plan: "pro",
          subscription_status: "active",
        })
        .eq("id", orgId)
    }
  } else if (event.type === "customer.subscription.updated") {
    const subscription = session as Stripe.Subscription
    // Find org by customer id
    const { data: org } = await supabase
      .from("organizations")
      .select("id")
      .eq("stripe_customer_id", subscription.customer as string)
      .single()

    if (org) {
      await supabase
        .from("organizations")
        .update({
          plan: subscription.status === "active" ? "pro" : "free",
          subscription_status: subscription.status,
        })
        .eq("id", org.id)
    }
  } else if (event.type === "customer.subscription.deleted") {
    const subscription = session as Stripe.Subscription
    const { data: org } = await supabase
      .from("organizations")
      .select("id")
      .eq("stripe_customer_id", subscription.customer as string)
      .single()

    if (org) {
      await supabase
        .from("organizations")
        .update({
          plan: "free",
          subscription_status: "canceled",
        })
        .eq("id", org.id)
    }
  }

  return new NextResponse(null, { status: 200 })
}

async function handleProductCheckout(
  supabase: ReturnType<typeof createAdminClient>,
  checkoutSession: Stripe.Checkout.Session
) {
  const { cartId, userId, sessionId, shippingAddress, billingAddress } =
    checkoutSession.metadata || {}

  if (!cartId) {
    console.error("No cartId in checkout session metadata")
    return
  }

  // Parse addresses
  let shipping: Address
  let billing: Address | null = null

  try {
    shipping = JSON.parse(shippingAddress || "{}")
    billing = billingAddress ? JSON.parse(billingAddress) : null
  } catch {
    console.error("Failed to parse addresses")
    return
  }

  // Get cart with items
  const { data: cart, error: cartError } = await supabase
    .from("carts")
    .select(
      `
      id,
      items:cart_items(
        id,
        variant_id,
        quantity,
        variant:product_variants(
          id,
          size,
          color,
          sku,
          stock_quantity,
          product:products(id, name, price)
        )
      )
    `
    )
    .eq("id", cartId)
    .single()

  if (cartError || !cart) {
    console.error("Failed to get cart:", cartError)
    return
  }

  // Calculate totals
  let subtotal = 0
  const orderItems: Array<{
    variant_id: string
    product_name: string
    variant_info: string
    quantity: number
    unit_price: number
  }> = []

  for (const item of cart.items || []) {
    // Handle Supabase's join format which may return array or object
    const rawItem = item as unknown as {
      variant_id: string
      quantity: number
      variant: {
        size: string
        color: string
        product: { name: string; price: number } | { name: string; price: number }[]
      } | {
        size: string
        color: string
        product: { name: string; price: number } | { name: string; price: number }[]
      }[] | null
    }

    // Normalize variant (could be array or object from Supabase join)
    const variantData = Array.isArray(rawItem.variant) ? rawItem.variant[0] : rawItem.variant
    if (!variantData) continue

    // Normalize product (could be array or object)
    const productData = Array.isArray(variantData.product) ? variantData.product[0] : variantData.product
    if (!productData) continue

    const price = productData.price
    subtotal += price * rawItem.quantity

    orderItems.push({
      variant_id: rawItem.variant_id,
      product_name: productData.name,
      variant_info: `Size ${variantData.size}, ${variantData.color}`,
      quantity: rawItem.quantity,
      unit_price: price,
    })
  }

  const shippingCost = checkoutSession.shipping_cost?.amount_total || 0
  const tax = 0 // Could calculate based on address
  const total = subtotal + shippingCost + tax

  // Create order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: userId || null,
      email: checkoutSession.customer_email || "",
      status: "paid",
      stripe_payment_intent_id:
        typeof checkoutSession.payment_intent === "string"
          ? checkoutSession.payment_intent
          : checkoutSession.payment_intent?.id || null,
      stripe_checkout_session_id: checkoutSession.id,
      shipping_address: shipping,
      billing_address: billing || shipping,
      subtotal,
      shipping_cost: shippingCost,
      tax,
      total,
    })
    .select("id")
    .single()

  if (orderError || !order) {
    console.error("Failed to create order:", orderError)
    return
  }

  // Create order items
  const orderItemsWithOrderId = orderItems.map((item) => ({
    ...item,
    order_id: order.id,
  }))

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItemsWithOrderId)

  if (itemsError) {
    console.error("Failed to create order items:", itemsError)
  }

  // Decrement stock using the database function
  const { error: stockError } = await supabase.rpc("decrement_stock_for_order", {
    p_order_id: order.id,
  })

  if (stockError) {
    console.error("Failed to decrement stock:", stockError)
  }

  // Clear the cart
  await supabase.from("cart_items").delete().eq("cart_id", cartId)
  await supabase.from("carts").delete().eq("id", cartId)

  console.log(`Order ${order.id} created successfully`)
}
