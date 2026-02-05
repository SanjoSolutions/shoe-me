import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ArrowLeft } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { AdminProductForm } from "@/components/admin"
import { getAdminProductById } from "@/actions/admin"

interface EditProductPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params
  const t = await getTranslations("admin.products")

  const product = await getAdminProductById(id)

  if (!product) {
    notFound()
  }

  return (
    <div>
      <Button variant="ghost" asChild className="mb-4">
        <Link href="/admin/products">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("backToProducts")}
        </Link>
      </Button>

      <AdminProductForm product={product} />
    </div>
  )
}
