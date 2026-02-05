import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ArrowLeft } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { AdminVariantForm } from "@/components/admin"
import { getAdminProductById, getProductVariants } from "@/actions/admin"

interface VariantsPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function VariantsPage({ params }: VariantsPageProps) {
  const { id } = await params
  const t = await getTranslations("admin.variants")

  const [product, variants] = await Promise.all([
    getAdminProductById(id),
    getProductVariants(id),
  ])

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

      <div className="mb-6">
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <p className="text-muted-foreground">{t("manageVariants")}</p>
      </div>

      <AdminVariantForm productId={id} variants={variants} />
    </div>
  )
}
