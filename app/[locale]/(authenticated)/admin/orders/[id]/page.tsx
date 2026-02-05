import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ArrowLeft } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { OrderDetail } from "@/components/orders"
import { createClient } from "@/lib/supabase/server"
import { isAdmin } from "@/lib/auth"
import type { OrderWithItems, OrderItem } from "@/lib/types/shop"

interface AdminOrderDetailPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const { id } = await params
  const t = await getTranslations("admin.orders")

  if (!(await isAdmin())) {
    notFound()
  }

  const supabase = await createClient()

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single()

  if (orderError || !order) {
    notFound()
  }

  const { data: items } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", id)

  const orderWithItems: OrderWithItems = {
    ...order,
    items: (items || []) as OrderItem[],
  }

  return (
    <div>
      <Button variant="ghost" asChild className="mb-4">
        <Link href="/admin/orders">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("backToOrders")}
        </Link>
      </Button>

      <OrderDetail order={orderWithItems} />
    </div>
  )
}
