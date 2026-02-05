import { Suspense } from "react"
import { notFound, redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ArrowLeft } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { OrderDetail } from "@/components/orders"
import { getOrderById } from "@/actions/orders"
import { createClient } from "@/lib/supabase/server"
import { Link } from "@/i18n/navigation"

interface OrderDetailPageProps {
  params: Promise<{
    orderId: string
  }>
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { orderId } = await params
  const t = await getTranslations("orders")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/auth/login?redirect=/orders/${orderId}`)
  }

  const order = await getOrderById(orderId)

  if (!order) {
    notFound()
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 w-full border-b" />}>
        <Header />
      </Suspense>

      <div className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/orders">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("backToOrders")}
          </Link>
        </Button>

        <OrderDetail order={order} />
      </div>

      <Footer />
    </main>
  )
}
