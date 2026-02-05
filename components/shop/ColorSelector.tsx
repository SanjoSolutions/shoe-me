"use client"

import { cn } from "@/lib/utils"
import type { ProductVariant } from "@/lib/types/shop"
import { useTranslations } from "next-intl"

interface ColorSelectorProps {
  variants: ProductVariant[]
  selectedColor: string | null
  onSelect: (color: string) => void
}

const colorMap: Record<string, string> = {
  Black: "bg-black",
  White: "bg-white border-2",
  Brown: "bg-amber-800",
  Tan: "bg-amber-200",
  Gray: "bg-gray-500",
  Blue: "bg-blue-600",
  Red: "bg-red-600",
  "Cherry Red": "bg-red-800",
  Burgundy: "bg-rose-900",
}

export function ColorSelector({
  variants,
  selectedColor,
  onSelect,
}: ColorSelectorProps) {
  const t = useTranslations("shop")

  // Get unique colors with availability
  const colorAvailability = new Map<string, boolean>()
  variants.forEach((v) => {
    const currentAvailable = colorAvailability.get(v.color) || false
    colorAvailability.set(v.color, currentAvailable || v.stock_quantity > 0)
  })

  const colors = Array.from(colorAvailability.entries())

  if (colors.length <= 1) {
    return null
  }

  return (
    <div>
      <label className="text-sm font-medium">
        {t("product.selectColor")}
        {selectedColor && (
          <span className="ml-2 font-normal text-muted-foreground">
            {selectedColor}
          </span>
        )}
      </label>
      <div className="mt-2 flex flex-wrap gap-3">
        {colors.map(([color, isAvailable]) => (
          <button
            key={color}
            onClick={() => isAvailable && onSelect(color)}
            disabled={!isAvailable}
            className={cn(
              "w-8 h-8 rounded-full transition-all",
              colorMap[color] || "bg-gray-300",
              selectedColor === color && "ring-2 ring-primary ring-offset-2",
              !isAvailable && "opacity-50 cursor-not-allowed"
            )}
            title={color}
            aria-label={color}
          />
        ))}
      </div>
    </div>
  )
}
