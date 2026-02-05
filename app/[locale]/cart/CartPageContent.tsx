"use client"

import { ShoppingBag } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { CartWithItems } from "@/lib/types/shop"
import { formatPrice } from "@/lib/types/shop"
import { CartItem, CartSummary, useCart } from "@/components/cart"
import { Link } from "@/i18n/navigation"
import { useEffect } from "react"

interface CartPageContentProps {
  initialCart: CartWithItems | null
}

export function CartPageContent({ initialCart }: CartPageContentProps) {
  const t = useTranslations("cart")
  const { cart, refreshCart } = useCart()

  // Use the cart from context if available, otherwise use initial
  const displayCart = cart || initialCart

  // Refresh on mount to ensure we have latest
  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  if (!displayCart?.items || displayCart.items.length === 0) {
    return (
      <div className="text-center py-12">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">{t("emptyTitle")}</h2>
        <p className="text-muted-foreground mb-6">{t("emptyDescription")}</p>
        <Button asChild>
          <Link href="/shop">{t("continueShopping")}</Link>
        </Button>
      </div>
    )
  }

  const subtotal = displayCart.items.reduce((sum, item) => {
    const price = item.variant?.product?.price || 0
    return sum + price * item.quantity
  }, 0)

  const shippingEstimate = subtotal >= 10000 ? 0 : 999

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Cart Items */}
      <div className="lg:col-span-2">
        <Card>
          <CardContent className="p-6">
            <div className="divide-y">
              {displayCart.items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Summary */}
      <div>
        <Card className="sticky top-4">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">{t("orderSummary")}</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {t("subtotal")} ({displayCart.items.length}{" "}
                  {displayCart.items.length === 1 ? t("item") : t("items")})
                </span>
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
              <div className="flex justify-between font-semibold text-base pt-3 border-t">
                <span>{t("total")}</span>
                <span>{formatPrice(subtotal + shippingEstimate)}</span>
              </div>
            </div>

            <Button asChild className="w-full mt-6">
              <Link href="/checkout">{t("proceedToCheckout")}</Link>
            </Button>

            <Button variant="outline" asChild className="w-full mt-2">
              <Link href="/shop">{t("continueShopping")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
