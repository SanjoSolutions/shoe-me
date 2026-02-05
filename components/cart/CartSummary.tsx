"use client"

import { useTranslations } from "next-intl"
import { formatPrice } from "@/lib/types/shop"
import { useCart } from "./CartProvider"

export function CartSummary() {
  const t = useTranslations("cart")
  const { subtotal } = useCart()

  // Estimate shipping (free over $100)
  const shippingEstimate = subtotal >= 10000 ? 0 : 999

  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between">
        <span className="text-muted-foreground">{t("subtotal")}</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-muted-foreground">{t("shipping")}</span>
        <span>
          {shippingEstimate === 0
            ? t("free")
            : formatPrice(shippingEstimate)}
        </span>
      </div>
      {subtotal > 0 && subtotal < 10000 && (
        <p className="text-xs text-muted-foreground">
          {t("freeShippingThreshold", {
            amount: formatPrice(10000 - subtotal),
          })}
        </p>
      )}
      <div className="flex justify-between font-medium text-base pt-2 border-t">
        <span>{t("total")}</span>
        <span>{formatPrice(subtotal + shippingEstimate)}</span>
      </div>
    </div>
  )
}
