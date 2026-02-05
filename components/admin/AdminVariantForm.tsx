"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  createVariant,
  updateVariant,
  deleteVariant,
} from "@/actions/admin"
import type { ProductVariant } from "@/lib/types/shop"

interface AdminVariantFormProps {
  productId: string
  variants: ProductVariant[]
}

export function AdminVariantForm({ productId, variants }: AdminVariantFormProps) {
  const t = useTranslations("admin.variants")
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [size, setSize] = useState("")
  const [color, setColor] = useState("")
  const [sku, setSku] = useState("")
  const [stockQuantity, setStockQuantity] = useState("")
  const [isActive, setIsActive] = useState(true)

  const resetForm = () => {
    setSize("")
    setColor("")
    setSku("")
    setStockQuantity("")
    setIsActive(true)
    setIsAdding(false)
    setEditingId(null)
    setError(null)
  }

  const startEditing = (variant: ProductVariant) => {
    setEditingId(variant.id)
    setSize(variant.size)
    setColor(variant.color)
    setSku(variant.sku)
    setStockQuantity(String(variant.stock_quantity))
    setIsActive(variant.is_active)
    setIsAdding(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const variantData = {
      product_id: productId,
      size,
      color,
      sku,
      stock_quantity: parseInt(stockQuantity, 10),
      is_active: isActive,
    }

    try {
      if (editingId) {
        const result = await updateVariant(editingId, variantData)
        if (result.error) {
          setError(result.error)
        } else {
          resetForm()
          window.location.reload()
        }
      } else {
        const result = await createVariant(variantData)
        if (result.error) {
          setError(result.error)
        } else {
          resetForm()
          window.location.reload()
        }
      }
    } catch {
      setError("An error occurred")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (variantId: string) => {
    if (!confirm(t("confirmDelete"))) return

    setIsSubmitting(true)
    const result = await deleteVariant(variantId)
    if (result.error) {
      setError(result.error)
    } else {
      window.location.reload()
    }
    setIsSubmitting(false)
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{t("title")}</CardTitle>
        {!isAdding && !editingId && (
          <Button size="sm" onClick={() => setIsAdding(true)}>
            <Plus className="h-4 w-4 mr-1" />
            {t("addVariant")}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {/* Variant Form */}
        {(isAdding || editingId) && (
          <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <Label htmlFor="size">{t("form.size")}</Label>
                <Input
                  id="size"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="10"
                  required
                />
              </div>
              <div>
                <Label htmlFor="color">{t("form.color")}</Label>
                <Input
                  id="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="Black"
                  required
                />
              </div>
              <div>
                <Label htmlFor="sku">{t("form.sku")}</Label>
                <Input
                  id="sku"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SKU-001"
                  required
                />
              </div>
              <div>
                <Label htmlFor="stock">{t("form.stock")}</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <Checkbox
                id="variant_active"
                checked={isActive}
                onCheckedChange={(checked) => setIsActive(checked === true)}
              />
              <Label htmlFor="variant_active" className="font-normal">
                {t("form.isActive")}
              </Label>
            </div>

            {error && (
              <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm mb-4">
                {error}
              </div>
            )}

            <div className="flex gap-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? t("form.saving")
                  : editingId
                    ? t("form.update")
                    : t("form.add")}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm}>
                {t("form.cancel")}
              </Button>
            </div>
          </form>
        )}

        {/* Variants Table */}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("table.size")}</TableHead>
              <TableHead>{t("table.color")}</TableHead>
              <TableHead>{t("table.sku")}</TableHead>
              <TableHead>{t("table.stock")}</TableHead>
              <TableHead>{t("table.status")}</TableHead>
              <TableHead className="w-24">{t("table.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {variants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  {t("noVariants")}
                </TableCell>
              </TableRow>
            ) : (
              variants.map((variant) => (
                <TableRow key={variant.id}>
                  <TableCell>{variant.size}</TableCell>
                  <TableCell>{variant.color}</TableCell>
                  <TableCell className="font-mono text-sm">{variant.sku}</TableCell>
                  <TableCell>
                    <span
                      className={
                        variant.stock_quantity === 0
                          ? "text-red-600"
                          : variant.stock_quantity <= 5
                            ? "text-yellow-600"
                            : ""
                      }
                    >
                      {variant.stock_quantity}
                    </span>
                  </TableCell>
                  <TableCell>
                    {variant.is_active ? (
                      <span className="text-green-600">{t("active")}</span>
                    ) : (
                      <span className="text-muted-foreground">{t("inactive")}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => startEditing(variant)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(variant.id)}
                        disabled={isSubmitting}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
