import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductDetail } from "@/components/shop"
import { getProductById } from "@/actions/products"
import { Link } from "@/i18n/navigation"

interface ProductPageProps {
  params: Promise<{
    productId: string
  }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { productId } = await params
  const t = await getTranslations("shop")

  const product = await getProductById(productId)

  if (!product) {
    notFound()
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 w-full border-b" />}>
        <Header />
      </Suspense>

      <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm">
          <ol className="flex items-center gap-2 text-muted-foreground">
            <li>
              <Link href="/shop" className="hover:text-foreground">
                {t("title")}
              </Link>
            </li>
            <li>/</li>
            <li>
              <Link
                href={`/shop?category=${product.category}`}
                className="hover:text-foreground capitalize"
              >
                {t(`categories.${product.category}`)}
              </Link>
            </li>
            <li>/</li>
            <li className="text-foreground">{product.name}</li>
          </ol>
        </nav>

        <ProductDetail product={product} />
      </div>

      <Footer />
    </main>
  )
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { productId } = await params
  const product = await getProductById(productId)

  if (!product) {
    return {
      title: "Product Not Found",
    }
  }

  return {
    title: `${product.name} | ${product.brand}`,
    description: product.description || `Shop ${product.name} from ${product.brand}`,
  }
}
