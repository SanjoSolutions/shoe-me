import { Suspense } from "react"
import { getTranslations } from "next-intl/server"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { getCart } from "@/actions/cart"
import { CartPageContent } from "./CartPageContent"

export default async function CartPage() {
  const t = await getTranslations("cart")
  const cart = await getCart()

  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 w-full border-b" />}>
        <Header />
      </Suspense>

      <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>
        <CartPageContent initialCart={cart} />
      </div>

      <Footer />
    </main>
  )
}
