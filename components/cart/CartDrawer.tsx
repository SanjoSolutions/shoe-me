"use client"

import { useEffect } from "react"
import { X, ShoppingBag } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { useCart } from "./CartProvider"
import { CartItem } from "./CartItem"
import { CartSummary } from "./CartSummary"
import { Link } from "@/i18n/navigation"

export function CartDrawer() {
  const t = useTranslations("cart")
  const { cart, isOpen, closeCart, itemCount } = useCart()

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart()
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [closeCart])

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-background shadow-xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-14 border-b">
          <h2 className="font-semibold">
            {t("title")} ({itemCount})
          </h2>
          <Button variant="ghost" size="icon" onClick={closeCart}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4">
          {!cart?.items || cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">{t("empty")}</p>
              <Button onClick={closeCart} asChild>
                <Link href="/shop">{t("continueShopping")}</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {cart.items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart?.items && cart.items.length > 0 && (
          <div className="border-t px-4 py-4 space-y-4">
            <CartSummary />
            <div className="space-y-2">
              <Button asChild className="w-full" onClick={closeCart}>
                <Link href="/checkout">{t("checkout")}</Link>
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={closeCart}
                asChild
              >
                <Link href="/cart">{t("viewCart")}</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
