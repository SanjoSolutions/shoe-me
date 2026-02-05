import { Suspense } from "react"
import { getTranslations } from "next-intl/server"
import { CheckCircle } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Link } from "@/i18n/navigation"
import { getCheckoutSession } from "@/actions/checkout"

interface SuccessPageProps {
  searchParams: Promise<{
    session_id?: string
  }>
}

export default async function CheckoutSuccessPage({
  searchParams,
}: SuccessPageProps) {
  const params = await searchParams
  const t = await getTranslations("checkout.success")

  let orderEmail = ""

  if (params.session_id) {
    const session = await getCheckoutSession(params.session_id)
    if (session) {
      orderEmail = session.customer_email || ""
    }
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 w-full border-b" />}>
        <Header />
      </Suspense>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>

            <h1 className="text-2xl font-bold mb-2">{t("title")}</h1>
            <p className="text-muted-foreground mb-6">{t("message")}</p>

            {orderEmail && (
              <p className="text-sm text-muted-foreground mb-6">
                {t("emailSent", { email: orderEmail })}
              </p>
            )}

            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link href="/orders">{t("viewOrders")}</Link>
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
