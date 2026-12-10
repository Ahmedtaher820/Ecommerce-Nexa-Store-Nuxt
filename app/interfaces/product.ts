export interface ProductImage {
  id: string
  url: string
  altEn?: string | null
  altAr?: string | null
  sortOrder: number
  isPrimary: boolean
}

export interface ProductVariant {
  id: string
  sku: string
  colorEn?: string | null
  colorAr?: string | null
  colorHex?: string | null
  size?: string | null
  stock: number
  priceOverride?: number | null
  isActive: boolean
}

export interface ProductCardData {
  id: string
  slug: string
  nameEn: string
  nameAr: string
  price: number
  compareAtPrice?: number | null
  averageRating: number
  reviewCount: number
  images?: ProductImage[]
  isFeatured?: boolean
  isTrending?: boolean
}

export interface ProductDetails extends ProductCardData {
  descriptionEn: string
  descriptionAr: string
  categoryId: string
  variants: ProductVariant[]
  images: ProductImage[]
}

export interface CategoryData {
  id: string
  slug: string
  nameEn: string
  nameAr: string
  descriptionEn?: string | null
  descriptionAr?: string | null
  imageUrl?: string | null
}

export interface ProductCardProps {
  product: ProductCardData
  wished?: boolean
}

export interface ProductGalleryProps {
  images: ProductImage[]
  alt: string
}
