"use server"

import { createClient } from "@/lib/supabase/server"
import { isAdmin } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import type {
  Product,
  ProductVariant,
  ProductCategory,
} from "@/lib/types/shop"

// Admin Products Actions

export async function getAdminProducts(
  search?: string,
  page: number = 1,
  pageSize: number = 20
): Promise<{ products: Product[]; total: number }> {
  if (!(await isAdmin())) {
    return { products: [], total: 0 }
  }

  const supabase = await createClient()

  let query = supabase.from("products").select("*", { count: "exact" })

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,brand.ilike.%${search}%,description.ilike.%${search}%`
    )
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to)

  if (error) {
    console.error("Error fetching admin products:", error)
    return { products: [], total: 0 }
  }

  return {
    products: data as Product[],
    total: count || 0,
  }
}

export async function getAdminProductById(
  productId: string
): Promise<Product | null> {
  if (!(await isAdmin())) {
    return null
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .single()

  if (error) {
    console.error("Error fetching admin product:", error)
    return null
  }

  return data as Product
}

export async function createProduct(
  productData: Omit<Product, "id" | "created_at">
): Promise<{ success?: boolean; error?: string; product?: Product }> {
  if (!(await isAdmin())) {
    return { error: "Unauthorized" }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("products")
    .insert(productData)
    .select()
    .single()

  if (error) {
    console.error("Error creating product:", error)
    return { error: "Failed to create product" }
  }

  revalidatePath("/admin/products")
  revalidatePath("/shop")

  return { success: true, product: data as Product }
}

export async function updateProduct(
  productId: string,
  productData: Partial<Product>
): Promise<{ success?: boolean; error?: string }> {
  if (!(await isAdmin())) {
    return { error: "Unauthorized" }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from("products")
    .update(productData)
    .eq("id", productId)

  if (error) {
    console.error("Error updating product:", error)
    return { error: "Failed to update product" }
  }

  revalidatePath("/admin/products")
  revalidatePath(`/admin/products/${productId}`)
  revalidatePath("/shop")
  revalidatePath(`/shop/${productId}`)

  return { success: true }
}

export async function deleteProduct(
  productId: string
): Promise<{ success?: boolean; error?: string }> {
  if (!(await isAdmin())) {
    return { error: "Unauthorized" }
  }

  const supabase = await createClient()

  // Soft delete by setting is_active to false
  const { error } = await supabase
    .from("products")
    .update({ is_active: false })
    .eq("id", productId)

  if (error) {
    console.error("Error deleting product:", error)
    return { error: "Failed to delete product" }
  }

  revalidatePath("/admin/products")
  revalidatePath("/shop")

  return { success: true }
}

// Admin Variants Actions

export async function getProductVariants(
  productId: string
): Promise<ProductVariant[]> {
  if (!(await isAdmin())) {
    return []
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("product_variants")
    .select("*")
    .eq("product_id", productId)
    .order("size", { ascending: true })

  if (error) {
    console.error("Error fetching variants:", error)
    return []
  }

  return data as ProductVariant[]
}

export async function createVariant(
  variantData: Omit<ProductVariant, "id" | "created_at">
): Promise<{ success?: boolean; error?: string; variant?: ProductVariant }> {
  if (!(await isAdmin())) {
    return { error: "Unauthorized" }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("product_variants")
    .insert(variantData)
    .select()
    .single()

  if (error) {
    console.error("Error creating variant:", error)
    return { error: error.message || "Failed to create variant" }
  }

  revalidatePath(`/admin/products/${variantData.product_id}/variants`)
  revalidatePath("/shop")

  return { success: true, variant: data as ProductVariant }
}

export async function updateVariant(
  variantId: string,
  variantData: Partial<ProductVariant>
): Promise<{ success?: boolean; error?: string }> {
  if (!(await isAdmin())) {
    return { error: "Unauthorized" }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from("product_variants")
    .update(variantData)
    .eq("id", variantId)

  if (error) {
    console.error("Error updating variant:", error)
    return { error: "Failed to update variant" }
  }

  revalidatePath("/admin/products")
  revalidatePath("/shop")

  return { success: true }
}

export async function deleteVariant(
  variantId: string
): Promise<{ success?: boolean; error?: string }> {
  if (!(await isAdmin())) {
    return { error: "Unauthorized" }
  }

  const supabase = await createClient()

  // Soft delete
  const { error } = await supabase
    .from("product_variants")
    .update({ is_active: false })
    .eq("id", variantId)

  if (error) {
    console.error("Error deleting variant:", error)
    return { error: "Failed to delete variant" }
  }

  revalidatePath("/admin/products")
  revalidatePath("/shop")

  return { success: true }
}
