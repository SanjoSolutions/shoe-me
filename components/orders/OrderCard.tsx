import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { formatDistanceToNow } from "date-fns"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Order, OrderStatus } from "@/lib/types/shop"
import { formatPrice } from "@/lib/types/shop"

interface OrderCardProps {
  order: Order
}

const statusColors: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  paid: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
}

export function OrderCard({ order }: OrderCardProps) {
  const t = useTranslations("orders")

  return (
    <Link href={`/orders/${order.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium truncate">
                  {t("orderNumber", { id: order.id.slice(0, 8) })}
                </span>
                <Badge className={statusColors[order.status]}>
                  {t(`status.${order.status}`)}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(order.created_at), {
                  addSuffix: true,
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatPrice(order.total)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
