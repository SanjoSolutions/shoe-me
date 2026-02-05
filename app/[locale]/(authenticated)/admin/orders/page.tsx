import { getTranslations } from "next-intl/server"
import { AdminOrderTable } from "@/components/admin"
import { getAllOrders } from "@/actions/orders"

interface AdminOrdersPageProps {
  searchParams: Promise<{
    status?: string
    page?: string
  }>
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const params = await searchParams
  const t = await getTranslations("admin.orders")

  const page = parseInt(params.page || "1", 10)
  const { orders, total } = await getAllOrders(params.status, page, 20)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("totalOrders", { count: total })}
        </p>
      </div>

      <AdminOrderTable orders={orders} />
    </div>
  )
}
