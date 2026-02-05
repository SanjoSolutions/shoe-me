import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CheckoutForm } from "@/components/checkout"
import { getCart } from "@/actions/cart"
import { createClient } from "@/lib/supabase/server"

export default async function CheckoutPage() {
  const t = await getTranslations("checkout")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const cart = await getCart()

  // Redirect to cart if empty
  if (!cart || !cart.items || cart.items.length === 0) {
    redirect("/cart")
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 w-full border-b" />}>
        <Header />
      </Suspense>

      <div className="flex-1 w-full max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>
        <CheckoutForm cart={cart} userEmail={user?.email} />
      </div>

      <Footer />
    </main>
  )
}
