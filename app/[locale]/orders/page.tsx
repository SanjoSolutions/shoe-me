import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { OrderList } from "@/components/orders"
import { getOrders } from "@/actions/orders"
import { createClient } from "@/lib/supabase/server"

export default async function OrdersPage() {
  const t = await getTranslations("orders")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/orders")
  }

  const orders = await getOrders()

  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 w-full border-b" />}>
        <Header />
      </Suspense>

      <div className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>
        <OrderList orders={orders} />
      </div>

      <Footer />
    </main>
  )
}
