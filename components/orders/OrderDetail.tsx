import { useTranslations } from "next-intl"
import { format } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { OrderWithItems, OrderStatus, Address } from "@/lib/types/shop"
import { formatPrice } from "@/lib/types/shop"

interface OrderDetailProps {
  order: OrderWithItems
}

const statusColors: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  paid: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
}

function AddressDisplay({ address, title }: { address: Address; title: string }) {
  return (
    <div>
      <h4 className="font-medium mb-2">{title}</h4>
      <div className="text-sm text-muted-foreground space-y-1">
        <p>{address.name}</p>
        <p>{address.line1}</p>
        {address.line2 && <p>{address.line2}</p>}
        <p>
          {address.city}, {address.state} {address.postal_code}
        </p>
        <p>{address.country}</p>
        {address.phone && <p>{address.phone}</p>}
      </div>
    </div>
  )
}

export function OrderDetail({ order }: OrderDetailProps) {
  const t = useTranslations("orders")

  const statusSteps: OrderStatus[] = ["pending", "paid", "shipped", "delivered"]
  const currentStepIndex = statusSteps.indexOf(order.status)

  return (
    <div className="space-y-6">
      {/* Order Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>
                {t("orderNumber", { id: order.id.slice(0, 8) })}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {t("placedOn", {
                  date: format(new Date(order.created_at), "PPP"),
                })}
              </p>
            </div>
            <Badge className={statusColors[order.status]}>
              {t(`status.${order.status}`)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {/* Status Timeline */}
          {order.status !== "cancelled" && (
            <div className="flex items-center justify-between mb-6">
              {statusSteps.map((step, index) => (
                <div key={step} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      index <= currentStepIndex
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {index + 1}
                  </div>
                  {index < statusSteps.length - 1 && (
                    <div
                      className={`w-12 sm:w-24 h-1 mx-2 ${
                        index < currentStepIndex ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-between text-xs text-muted-foreground">
            {statusSteps.map((step) => (
              <span key={step} className="text-center">
                {t(`status.${step}`)}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Order Items */}
      <Card>
        <CardHeader>
          <CardTitle>{t("items")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-start py-2"
              >
                <div>
                  <p className="font-medium">{item.product_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.variant_info}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t("quantity")}: {item.quantity}
                  </p>
                </div>
                <p className="font-medium">
                  {formatPrice(item.unit_price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <Separator className="my-4" />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("subtotal")}</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("shipping")}</span>
              <span>
                {order.shipping_cost === 0
                  ? t("free")
                  : formatPrice(order.shipping_cost)}
              </span>
            </div>
            {order.tax > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("tax")}</span>
                <span>{formatPrice(order.tax)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-semibold text-base">
              <span>{t("total")}</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Addresses */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("shippingAddress")}</CardTitle>
          </CardHeader>
          <CardContent>
            <AddressDisplay
              address={order.shipping_address}
              title=""
            />
          </CardContent>
        </Card>

        {order.billing_address && (
          <Card>
            <CardHeader>
              <CardTitle>{t("billingAddress")}</CardTitle>
            </CardHeader>
            <CardContent>
              <AddressDisplay
                address={order.billing_address}
                title=""
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
