"use server"

import { createClient } from "@/lib/supabase/server"
import type { Order, OrderWithItems, OrderItem } from "@/lib/types/shop"

export async function getOrders(): Promise<Order[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching orders:", error)
    return []
  }

  return data as Order[]
}

export async function getOrderById(orderId: string): Promise<OrderWithItems | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single()

  if (orderError || !order) {
    console.error("Error fetching order:", orderError)
    return null
  }

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", orderId)

  if (itemsError) {
    console.error("Error fetching order items:", itemsError)
    return null
  }

  return {
    ...(order as Order),
    items: items as OrderItem[],
  }
}

export async function getOrderByEmail(
  orderId: string,
  email: string
): Promise<OrderWithItems | null> {
  const supabase = await createClient()

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("email", email)
    .single()

  if (orderError || !order) {
    return null
  }

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", orderId)

  if (itemsError) {
    return null
  }

  return {
    ...(order as Order),
    items: items as OrderItem[],
  }
}

// Admin functions
export async function getAllOrders(
  status?: string,
  page: number = 1,
  pageSize: number = 20
): Promise<{ orders: Order[]; total: number }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { orders: [], total: 0 }
  }

  // Check if user is admin
  const isAdmin = user.user_metadata?.is_admin === "true"
  if (!isAdmin) {
    return { orders: [], total: 0 }
  }

  let query = supabase
    .from("orders")
    .select("*", { count: "exact" })

  if (status) {
    query = query.eq("status", status)
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to)

  if (error) {
    console.error("Error fetching all orders:", error)
    return { orders: [], total: 0 }
  }

  return {
    orders: data as Order[],
    total: count || 0,
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: string
): Promise<{ success?: boolean; error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  // Check if user is admin
  const isAdmin = user.user_metadata?.is_admin === "true"
  if (!isAdmin) {
    return { error: "Unauthorized" }
  }

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)

  if (error) {
    console.error("Error updating order status:", error)
    return { error: "Failed to update order status" }
  }

  return { success: true }
}
