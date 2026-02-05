"use client"

import { useState } from "react"
import { Minus, Plus, Trash2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import type { CartItemWithDetails } from "@/lib/types/shop"
import { formatPrice } from "@/lib/types/shop"
import { useCart } from "./CartProvider"
import { Link } from "@/i18n/navigation"

interface CartItemProps {
  item: CartItemWithDetails
}

export function CartItem({ item }: CartItemProps) {
  const t = useTranslations("cart")
  const { updateQuantity, removeItem } = useCart()
  const [isUpdating, setIsUpdating] = useState(false)

  const product = item.variant?.product
  const variant = item.variant

  if (!product || !variant) return null

  const imageUrl =
    product.images?.[0] || "https://placehold.co/100x100?text=No+Image"

  const handleUpdateQuantity = async (newQuantity: number) => {
    setIsUpdating(true)
    await updateQuantity(item.id, newQuantity)
    setIsUpdating(false)
  }

  const handleRemove = async () => {
    setIsUpdating(true)
    await removeItem(item.id)
    setIsUpdating(false)
  }

  return (
    <div className="flex gap-4 py-4 border-b">
      {/* Image */}
      <Link href={`/shop/${product.id}`} className="flex-shrink-0">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-20 h-20 object-cover rounded-md"
        />
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/shop/${product.id}`}
          className="font-medium hover:underline line-clamp-1"
        >
          {product.name}
        </Link>
        <p className="text-sm text-muted-foreground">
          {t("size")}: {variant.size} | {t("color")}: {variant.color}
        </p>
        <p className="text-sm font-medium mt-1">
          {formatPrice(product.price)}
        </p>

        {/* Quantity Controls */}
        <div className="flex items-center gap-2 mt-2">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => handleUpdateQuantity(item.quantity - 1)}
            disabled={isUpdating || item.quantity <= 1}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <span className="w-8 text-center text-sm">{item.quantity}</span>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => handleUpdateQuantity(item.quantity + 1)}
            disabled={isUpdating || item.quantity >= variant.stock_quantity}
          >
            <Plus className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 ml-auto text-muted-foreground hover:text-destructive"
            onClick={handleRemove}
            disabled={isUpdating}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
