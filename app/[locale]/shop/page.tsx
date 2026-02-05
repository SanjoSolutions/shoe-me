import { Suspense } from "react"
import { getTranslations } from "next-intl/server"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductGrid, ProductFilters, Pagination } from "@/components/shop"
import {
  getProducts,
  getCategories,
  getBrands,
  getAvailableSizes,
  getAvailableColors,
} from "@/actions/products"
import type { ProductCategory } from "@/lib/types/shop"

interface ShopPageProps {
  searchParams: Promise<{
    category?: string
    brand?: string
    size?: string
    color?: string
    minPrice?: string
    maxPrice?: string
    search?: string
    page?: string
  }>
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams
  const t = await getTranslations("shop")

  const page = parseInt(params.page || "1", 10)

  const filters = {
    category: params.category as ProductCategory | undefined,
    brand: params.brand,
    minPrice: params.minPrice ? parseInt(params.minPrice, 10) : undefined,
    maxPrice: params.maxPrice ? parseInt(params.maxPrice, 10) : undefined,
    search: params.search,
  }

  const [productsResult, categories, brands, sizes, colors] = await Promise.all(
    [
      getProducts(filters, page, 12),
      getCategories(),
      getBrands(),
      getAvailableSizes(),
      getAvailableColors(),
    ]
  )

  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 w-full border-b" />}>
        <Header />
      </Suspense>

      <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>

        <div className="grid md:grid-cols-[250px_1fr] gap-8">
          {/* Filters Sidebar */}
          <aside className="space-y-6">
            <Suspense fallback={<div className="h-96 bg-muted animate-pulse rounded" />}>
              <ProductFilters
                categories={categories}
                brands={brands}
                sizes={sizes}
                colors={colors}
                currentFilters={{
                  category: params.category,
                  brand: params.brand,
                  size: params.size,
                  color: params.color,
                  minPrice: params.minPrice,
                  maxPrice: params.maxPrice,
                  search: params.search,
                }}
              />
            </Suspense>
          </aside>

          {/* Products Grid */}
          <div>
            <div className="mb-4 text-sm text-muted-foreground">
              {t("showingProducts", {
                count: productsResult.data.length,
                total: productsResult.total,
              })}
            </div>

            <ProductGrid
              products={productsResult.data}
              emptyMessage={t("noProducts")}
            />

            <Pagination
              currentPage={productsResult.page}
              totalPages={productsResult.totalPages}
            />
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
