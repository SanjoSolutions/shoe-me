import { getTranslations } from "next-intl/server"
import { ArrowLeft } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { AdminProductForm } from "@/components/admin"

export default async function NewProductPage() {
  const t = await getTranslations("admin.products")

  return (
    <div>
      <Button variant="ghost" asChild className="mb-4">
        <Link href="/admin/products">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("backToProducts")}
        </Link>
      </Button>

      <AdminProductForm />
    </div>
  )
}
