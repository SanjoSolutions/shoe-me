import { Suspense } from "react"
import { getTranslations } from "next-intl/server"
import { XCircle } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Link } from "@/i18n/navigation"

export default async function CheckoutCancelPage() {
  const t = await getTranslations("checkout.cancel")

  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 w-full border-b" />}>
        <Header />
      </Suspense>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-10 h-10 text-yellow-600" />
            </div>

            <h1 className="text-2xl font-bold mb-2">{t("title")}</h1>
            <p className="text-muted-foreground mb-6">{t("message")}</p>

            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link href="/cart">{t("returnToCart")}</Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link href="/shop">{t("continueShopping")}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </main>
  )
}
