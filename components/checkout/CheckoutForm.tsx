"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { AddressForm } from "./AddressForm"
import { createProductCheckoutSession } from "@/actions/checkout"
import type { Address, CartWithItems } from "@/lib/types/shop"
import { formatPrice } from "@/lib/types/shop"

interface CheckoutFormProps {
  cart: CartWithItems
  userEmail?: string
}

const emptyAddress: Address = {
  name: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "US",
  phone: "",
}

export function CheckoutForm({ cart, userEmail }: CheckoutFormProps) {
  const t = useTranslations("checkout")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [email, setEmail] = useState(userEmail || "")
  const [shippingAddress, setShippingAddress] = useState<Address>(emptyAddress)
  const [billingAddress, setBillingAddress] = useState<Address>(emptyAddress)
  const [sameAsShipping, setSameAsShipping] = useState(true)

  const subtotal = cart.items.reduce((sum, item) => {
    return sum + (item.variant?.product?.price || 0) * item.quantity
  }, 0)

  const shippingCost = subtotal >= 10000 ? 0 : 999
  const total = subtotal + shippingCost

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    // Basic validation
    if (!email) {
      setError(t("errors.emailRequired"))
      setIsSubmitting(false)
      return
    }

    if (!shippingAddress.name || !shippingAddress.line1 || !shippingAddress.city) {
      setError(t("errors.addressRequired"))
      setIsSubmitting(false)
      return
    }

    try {
      const result = await createProductCheckoutSession(
        shippingAddress,
        sameAsShipping ? undefined : billingAddress,
        email
      )

      if (result.error) {
        setError(result.error)
      }
      // If successful, redirect happens automatically
    } catch {
      setError(t("errors.checkoutFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Contact Information */}
      {!userEmail && (
        <Card>
          <CardHeader>
            <CardTitle>{t("contact.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="email">{t("contact.email")}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                {t("contact.emailHelp")}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Shipping Address */}
      <Card>
        <CardHeader>
          <CardTitle>{t("shipping.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <AddressForm
            address={shippingAddress}
            onChange={setShippingAddress}
            prefix="shipping-"
          />
        </CardContent>
      </Card>

      {/* Billing Address */}
      <Card>
        <CardHeader>
          <CardTitle>{t("billing.title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="same-as-shipping"
              checked={sameAsShipping}
              onCheckedChange={(checked) => setSameAsShipping(checked === true)}
            />
            <label
              htmlFor="same-as-shipping"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {t("billing.sameAsShipping")}
            </label>
          </div>

          {!sameAsShipping && (
            <AddressForm
              address={billingAddress}
              onChange={setBillingAddress}
              prefix="billing-"
            />
          )}
        </CardContent>
      </Card>

      {/* Order Summary */}
      <Card>
        <CardHeader>
          <CardTitle>{t("summary.title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Items */}
          <div className="space-y-2">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.variant?.product?.name} ({item.variant?.size},{" "}
                  {item.variant?.color}) x {item.quantity}
                </span>
                <span>
                  {formatPrice((item.variant?.product?.price || 0) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("summary.subtotal")}</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("summary.shipping")}</span>
              <span>
                {shippingCost === 0 ? t("summary.free") : formatPrice(shippingCost)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-base pt-2 border-t">
              <span>{t("summary.total")}</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? t("processing") : t("payNow")}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        {t("secureCheckout")}
      </p>
    </form>
  )
}
