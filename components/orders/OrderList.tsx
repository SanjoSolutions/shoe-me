import { useTranslations } from "next-intl"
import { Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import type { Order } from "@/lib/types/shop"
import { OrderCard } from "./OrderCard"

interface OrderListProps {
  orders: Order[]
}

export function OrderList({ orders }: OrderListProps) {
  const t = useTranslations("orders")

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">{t("emptyTitle")}</h2>
        <p className="text-muted-foreground mb-6">{t("emptyDescription")}</p>
        <Button asChild>
          <Link href="/shop">{t("startShopping")}</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  )
}
