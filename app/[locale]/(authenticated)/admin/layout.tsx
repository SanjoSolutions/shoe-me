import { requireAdmin } from "@/lib/auth"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Package, ShoppingCart } from "lucide-react"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAdmin()
  const t = await getTranslations("admin")

  return (
    <div className="flex gap-8 w-full">
      {/* Sidebar */}
      <aside className="w-48 flex-shrink-0">
        <nav className="space-y-1">
          <Link
            href="/admin/products"
            className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent transition-colors"
          >
            <Package className="h-4 w-4" />
            {t("nav.products")}
          </Link>
          <Link
            href="/admin/orders"
            className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            {t("nav.orders")}
          </Link>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  )
}
