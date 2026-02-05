"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import type { ProductWithVariants, ProductVariant } from "@/lib/types/shop"
import { formatPrice } from "@/lib/types/shop"
import { Button } from "@/components/ui/button"
import { SizeSelector } from "./SizeSelector"
import { ColorSelector } from "./ColorSelector"
import { useCart } from "@/components/cart/CartProvider"

interface ProductDetailProps {
  product: ProductWithVariants
}

export function ProductDetail({ product }: ProductDetailProps) {
  const t = useTranslations("shop")
  const { addToCart } = useCart()
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null
  )
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedVariant = selectedVariantId
    ? product.variants.find((v) => v.id === selectedVariantId)
    : null

  const handleColorSelect = (color: string) => {
    setSelectedColor(color)
    // Clear variant selection when color changes
    setSelectedVariantId(null)
  }

  const handleSizeSelect = (variantId: string) => {
    setSelectedVariantId(variantId)
    setError(null)
  }

  const handleAddToCart = async () => {
    if (!selectedVariantId) {
      setError(t("product.pleaseSelectSize"))
      return
    }

    setIsAdding(true)
    setError(null)

    try {
      const result = await addToCart(selectedVariantId, 1)
      if (result.error) {
        setError(result.error)
      }
    } catch {
      setError(t("product.addToCartError"))
    } finally {
      setIsAdding(false)
    }
  }

  const images =
    product.images.length > 0
      ? product.images
      : ["https://placehold.co/600x600?text=No+Image"]

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Image Gallery */}
      <div className="space-y-4">
        <div className="aspect-square overflow-hidden rounded-lg bg-muted">
          <img
            src={images[selectedImageIndex]}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImageIndex(index)}
                className={`w-20 h-20 rounded-md overflow-hidden flex-shrink-0 border-2 ${
                  selectedImageIndex === index
                    ? "border-primary"
                    : "border-transparent"
                }`}
              >
                <img
                  src={image}
                  alt={`${product.name} ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="space-y-6">
        <div>
          <p className="text-sm text-muted-foreground uppercase tracking-wide">
            {product.brand}
          </p>
          <h1 className="text-3xl font-bold mt-1">{product.name}</h1>
          <p className="text-2xl font-bold mt-2">
            {formatPrice(product.price)}
          </p>
        </div>

        {product.description && (
          <p className="text-muted-foreground">{product.description}</p>
        )}

        <div className="space-y-4">
          {/* Color Selector */}
          <ColorSelector
            variants={product.variants}
            selectedColor={selectedColor}
            onSelect={handleColorSelect}
          />

          {/* Size Selector */}
          <SizeSelector
            variants={product.variants}
            selectedVariantId={selectedVariantId}
            selectedColor={selectedColor}
            onSelect={handleSizeSelect}
          />

          {/* Stock Info */}
          {selectedVariant && (
            <p className="text-sm">
              {selectedVariant.stock_quantity > 0 ? (
                <span className="text-green-600">
                  {selectedVariant.stock_quantity <= 5
                    ? t("product.onlyXLeft", {
                        count: selectedVariant.stock_quantity,
                      })
                    : t("product.inStock")}
                </span>
              ) : (
                <span className="text-red-600">{t("product.outOfStock")}</span>
              )}
            </p>
          )}

          {/* Error Message */}
          {error && <p className="text-sm text-red-600">{error}</p>}

          {/* Add to Cart Button */}
          <Button
            onClick={handleAddToCart}
            disabled={isAdding || !selectedVariantId}
            size="lg"
            className="w-full"
          >
            {isAdding ? t("product.adding") : t("product.addToCart")}
          </Button>
        </div>

        {/* Additional Info */}
        <div className="border-t pt-6 space-y-2 text-sm text-muted-foreground">
          <p>
            {t("product.category")}: {t(`categories.${product.category}`)}
          </p>
          {selectedVariant && (
            <p>
              {t("product.sku")}: {selectedVariant.sku}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
