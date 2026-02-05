import { Link } from "@/i18n/navigation"
import type { Product } from "@/lib/types/shop"
import { formatPrice } from "@/lib/types/shop"
import { Card, CardContent, CardFooter } from "@/components/ui/card"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const imageUrl =
    product.images[0] || "https://placehold.co/400x400?text=No+Image"

  return (
    <Link href={`/shop/${product.id}`}>
      <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">
            {product.brand}
          </p>
          <h3 className="font-semibold mt-1 line-clamp-2">{product.name}</h3>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <p className="text-lg font-bold">{formatPrice(product.price)}</p>
        </CardFooter>
      </Card>
    </Link>
  )
}
