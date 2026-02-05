"use client"

import { useState } from "react"
import { useRouter } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createProduct, updateProduct } from "@/actions/admin"
import type { Product, ProductCategory } from "@/lib/types/shop"

interface AdminProductFormProps {
  product?: Product
}

const categories: ProductCategory[] = [
  "sneakers",
  "boots",
  "sandals",
  "formal",
  "athletic",
]

export function AdminProductForm({ product }: AdminProductFormProps) {
  const t = useTranslations("admin.products")
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState(product?.name || "")
  const [description, setDescription] = useState(product?.description || "")
  const [price, setPrice] = useState(
    product ? String(product.price / 100) : ""
  )
  const [category, setCategory] = useState<ProductCategory>(
    product?.category || "sneakers"
  )
  const [brand, setBrand] = useState(product?.brand || "")
  const [images, setImages] = useState(product?.images?.join("\n") || "")
  const [isActive, setIsActive] = useState(product?.is_active ?? true)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const productData = {
      name,
      description: description || null,
      price: Math.round(parseFloat(price) * 100),
      category,
      brand,
      images: images
        .split("\n")
        .map((url) => url.trim())
        .filter(Boolean),
      is_active: isActive,
    }

    try {
      if (product) {
        const result = await updateProduct(product.id, productData)
        if (result.error) {
          setError(result.error)
        } else {
          router.push("/admin/products")
        }
      } else {
        const result = await createProduct(productData)
        if (result.error) {
          setError(result.error)
        } else if (result.product) {
          router.push(`/admin/products/${result.product.id}/variants`)
        }
      }
    } catch {
      setError("An error occurred")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>
            {product ? t("editProduct") : t("newProduct")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">{t("form.name")}</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="description">{t("form.description")}</Label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full min-h-[100px] px-3 py-2 border rounded-md"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">{t("form.price")}</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="brand">{t("form.brand")}</Label>
              <Input
                id="brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="category">{t("form.category")}</Label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full px-3 py-2 border rounded-md"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {t(`categories.${cat}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="images">{t("form.images")}</Label>
            <textarea
              id="images"
              value={images}
              onChange={(e) => setImages(e.target.value)}
              placeholder={t("form.imagesPlaceholder")}
              className="w-full min-h-[80px] px-3 py-2 border rounded-md"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {t("form.imagesHelp")}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="is_active"
              checked={isActive}
              onCheckedChange={(checked) => setIsActive(checked === true)}
            />
            <Label htmlFor="is_active" className="font-normal">
              {t("form.isActive")}
            </Label>
          </div>

          {error && (
            <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? t("form.saving")
                : product
                  ? t("form.save")
                  : t("form.create")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              {t("form.cancel")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
