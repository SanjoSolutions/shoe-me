"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { usePathname } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import type { ProductCategory } from "@/lib/types/shop"

interface ProductFiltersProps {
  categories: string[]
  brands: string[]
  sizes: string[]
  colors: string[]
  currentFilters: {
    category?: string
    brand?: string
    size?: string
    color?: string
    minPrice?: string
    maxPrice?: string
    search?: string
  }
}

export function ProductFilters({
  categories,
  brands,
  sizes,
  colors,
  currentFilters,
}: ProductFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const t = useTranslations("shop")

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    // Reset to page 1 when filters change
    params.delete("page")
    router.push(`${pathname}?${params.toString()}`)
  }

  const clearFilters = () => {
    router.push(pathname)
  }

  const hasActiveFilters = Object.values(currentFilters).some(Boolean)

  const categoryLabels: Record<ProductCategory, string> = {
    sneakers: t("categories.sneakers"),
    boots: t("categories.boots"),
    sandals: t("categories.sandals"),
    formal: t("categories.formal"),
    athletic: t("categories.athletic"),
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <Label htmlFor="search" className="text-sm font-medium">
          {t("filters.search")}
        </Label>
        <Input
          id="search"
          type="text"
          placeholder={t("filters.searchPlaceholder")}
          defaultValue={currentFilters.search || ""}
          onChange={(e) => {
            const value = e.target.value
            // Debounce search
            const timeout = setTimeout(() => {
              updateFilter("search", value || null)
            }, 300)
            return () => clearTimeout(timeout)
          }}
          className="mt-1"
        />
      </div>

      {/* Category */}
      <div>
        <Label className="text-sm font-medium">{t("filters.category")}</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category}
              variant={currentFilters.category === category ? "default" : "outline"}
              size="sm"
              onClick={() =>
                updateFilter(
                  "category",
                  currentFilters.category === category ? null : category
                )
              }
            >
              {categoryLabels[category as ProductCategory] || category}
            </Button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <Label className="text-sm font-medium">{t("filters.brand")}</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {brands.map((brand) => (
            <Button
              key={brand}
              variant={currentFilters.brand === brand ? "default" : "outline"}
              size="sm"
              onClick={() =>
                updateFilter(
                  "brand",
                  currentFilters.brand === brand ? null : brand
                )
              }
            >
              {brand}
            </Button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <Label className="text-sm font-medium">{t("filters.size")}</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {sizes.map((size) => (
            <Button
              key={size}
              variant={currentFilters.size === size ? "default" : "outline"}
              size="sm"
              onClick={() =>
                updateFilter(
                  "size",
                  currentFilters.size === size ? null : size
                )
              }
            >
              {size}
            </Button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <Label className="text-sm font-medium">{t("filters.color")}</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {colors.map((color) => (
            <Button
              key={color}
              variant={currentFilters.color === color ? "default" : "outline"}
              size="sm"
              onClick={() =>
                updateFilter(
                  "color",
                  currentFilters.color === color ? null : color
                )
              }
            >
              {color}
            </Button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <Label className="text-sm font-medium">{t("filters.priceRange")}</Label>
        <div className="mt-2 flex items-center gap-2">
          <Input
            type="number"
            placeholder={t("filters.min")}
            defaultValue={currentFilters.minPrice || ""}
            onChange={(e) => {
              const value = e.target.value
                ? String(parseInt(e.target.value) * 100)
                : null
              updateFilter("minPrice", value)
            }}
            className="w-24"
          />
          <span>-</span>
          <Input
            type="number"
            placeholder={t("filters.max")}
            defaultValue={currentFilters.maxPrice || ""}
            onChange={(e) => {
              const value = e.target.value
                ? String(parseInt(e.target.value) * 100)
                : null
              updateFilter("maxPrice", value)
            }}
            className="w-24"
          />
        </div>
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button variant="ghost" onClick={clearFilters} className="w-full">
          {t("filters.clearAll")}
        </Button>
      )}
    </div>
  )
}
