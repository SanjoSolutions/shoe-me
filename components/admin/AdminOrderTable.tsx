"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { format } from "date-fns"
import { Link } from "@/i18n/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { updateOrderStatus } from "@/actions/orders"
import type { Order, OrderStatus } from "@/lib/types/shop"
import { formatPrice } from "@/lib/types/shop"

interface AdminOrderTableProps {
  orders: Order[]
}

const statusColors: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  paid: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
}

const statuses: OrderStatus[] = ["pending", "paid", "shipped", "delivered", "cancelled"]

export function AdminOrderTable({ orders }: AdminOrderTableProps) {
  const t = useTranslations("admin.orders")
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId)
    await updateOrderStatus(orderId, newStatus)
    setUpdatingId(null)
    window.location.reload()
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {t("noOrders")}
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.order")}</TableHead>
          <TableHead>{t("table.customer")}</TableHead>
          <TableHead>{t("table.date")}</TableHead>
          <TableHead>{t("table.total")}</TableHead>
          <TableHead>{t("table.status")}</TableHead>
          <TableHead className="w-32">{t("table.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-mono text-sm">
              {order.id.slice(0, 8)}
            </TableCell>
            <TableCell>{order.email}</TableCell>
            <TableCell>
              {format(new Date(order.created_at), "MMM d, yyyy")}
            </TableCell>
            <TableCell>{formatPrice(order.total)}</TableCell>
            <TableCell>
              <Select
                value={order.status}
                onValueChange={(value) => handleStatusChange(order.id, value)}
                disabled={updatingId === order.id}
              >
                <SelectTrigger className="w-32">
                  <SelectValue>
                    <Badge className={statusColors[order.status]}>
                      {t(`status.${order.status}`)}
                    </Badge>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {t(`status.${status}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TableCell>
            <TableCell>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/admin/orders/${order.id}`}>{t("view")}</Link>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
