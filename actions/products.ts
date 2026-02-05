"use server"

import { createClient } from "@/lib/supabase/server"
import type {
  Product,
  ProductWithVariants,
  ProductFilters,
  PaginatedResult,
  ProductVariant,
} from "@/lib/types/shop"

export async function getProducts(
  filters?: ProductFilters,
  page: number = 1,
  pageSize: number = 12
): Promise<PaginatedResult<Product>> {
  const supabase = await createClient()

  let query = supabase
    .from("products")
    .select("*", { count: "exact" })
    .eq("is_active", true)

  // Apply filters
  if (filters?.category) {
    query = query.eq("category", filters.category)
  }
  if (filters?.brand) {
    query = query.eq("brand", filters.brand)
  }
  if (filters?.minPrice !== undefined) {
    query = query.gte("price", filters.minPrice)
  }
  if (filters?.maxPrice !== undefined) {
    query = query.lte("price", filters.maxPrice)
  }
  if (filters?.search) {
    query = query.or(
      `name.ilike.%${filters.search}%,description.ilike.%${filters.search}%,brand.ilike.%${filters.search}%`
    )
  }

  // Apply pagination
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to)

  if (error) {
    console.error("Error fetching products:", error)
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    }
  }

  const total = count || 0

  return {
    data: data as Product[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

export async function getProductById(
  productId: string
): Promise<ProductWithVariants | null> {
  const supabase = await createClient()

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .eq("is_active", true)
    .single()

  if (productError || !product) {
    console.error("Error fetching product:", productError)
    return null
  }

  const { data: variants, error: variantsError } = await supabase
    .from("product_variants")
    .select("*")
    .eq("product_id", productId)
    .eq("is_active", true)
    .order("size", { ascending: true })

  if (variantsError) {
    console.error("Error fetching variants:", variantsError)
    return null
  }

  return {
    ...(product as Product),
    variants: variants as ProductVariant[],
  }
}

export async function getCategories(): Promise<string[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("products")
    .select("category")
    .eq("is_active", true)

  if (error) {
    console.error("Error fetching categories:", error)
    return []
  }

  const categories = [...new Set(data.map((p) => p.category))]
  return categories.sort()
}

export async function getBrands(): Promise<string[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("products")
    .select("brand")
    .eq("is_active", true)

  if (error) {
    console.error("Error fetching brands:", error)
    return []
  }

  const brands = [...new Set(data.map((p) => p.brand))]
  return brands.sort()
}

export async function getAvailableSizes(): Promise<string[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("product_variants")
    .select("size")
    .eq("is_active", true)
    .gt("stock_quantity", 0)

  if (error) {
    console.error("Error fetching sizes:", error)
    return []
  }

  const sizes = [...new Set(data.map((v) => v.size))]
  // Sort sizes numerically
  return sizes.sort((a, b) => parseFloat(a) - parseFloat(b))
}

export async function getAvailableColors(): Promise<string[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("product_variants")
    .select("color")
    .eq("is_active", true)
    .gt("stock_quantity", 0)

  if (error) {
    console.error("Error fetching colors:", error)
    return []
  }

  const colors = [...new Set(data.map((v) => v.color))]
  return colors.sort()
}

export async function getFeaturedProducts(
  limit: number = 4
): Promise<Product[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching featured products:", error)
    return []
  }

  return data as Product[]
}
