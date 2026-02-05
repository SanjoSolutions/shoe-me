"use client"

import { cn } from "@/lib/utils"
import type { ProductVariant } from "@/lib/types/shop"
import { useTranslations } from "next-intl"

interface SizeSelectorProps {
  variants: ProductVariant[]
  selectedVariantId: string | null
  selectedColor: string | null
  onSelect: (variantId: string) => void
}

export function SizeSelector({
  variants,
  selectedVariantId,
  selectedColor,
  onSelect,
}: SizeSelectorProps) {
  const t = useTranslations("shop")

  // Filter variants by selected color if one is selected
  const filteredVariants = selectedColor
    ? variants.filter((v) => v.color === selectedColor)
    : variants

  // Get unique sizes for the filtered variants
  const sizeVariantMap = new Map<string, ProductVariant>()
  filteredVariants.forEach((v) => {
    if (!sizeVariantMap.has(v.size)) {
      sizeVariantMap.set(v.size, v)
    }
  })

  const sortedSizes = Array.from(sizeVariantMap.entries()).sort(
    ([a], [b]) => parseFloat(a) - parseFloat(b)
  )

  return (
    <div>
      <label className="text-sm font-medium">{t("product.selectSize")}</label>
      <div className="mt-2 flex flex-wrap gap-2">
        {sortedSizes.map(([size, variant]) => {
          const isOutOfStock = variant.stock_quantity === 0
          const isSelected = selectedVariantId === variant.id

          return (
            <button
              key={variant.id}
              onClick={() => !isOutOfStock && onSelect(variant.id)}
              disabled={isOutOfStock}
              className={cn(
                "min-w-[3rem] px-3 py-2 text-sm font-medium border rounded-md transition-colors",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input hover:border-primary",
                isOutOfStock &&
                  "opacity-50 cursor-not-allowed line-through text-muted-foreground"
              )}
              title={isOutOfStock ? t("product.outOfStock") : `${t("product.size")} ${size}`}
            >
              {size}
            </button>
          )
        })}
      </div>
      {sortedSizes.length === 0 && (
        <p className="mt-2 text-sm text-muted-foreground">
          {t("product.noSizesAvailable")}
        </p>
      )}
    </div>
  )
}
