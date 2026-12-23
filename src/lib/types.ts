export interface ProductSpec {
  [key: string]: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  tagline: string;
  price: number;
  originalPrice: number;
  discountPercentage: number;
  category: string;
  brand: string;
  rating: number;
  reviewsCount: number;
  stock: number;
  isFeatured?: boolean;
  isFlashDeal?: boolean;
  isNewArrival?: boolean;
  badge?: string;
  images: string[];
  thumbnail: string;
  /** Fills its frame, unlike a cutout. */
  photo?: boolean;
  description: string;
  highlights: string[];
  specs: ProductSpec;
  colors: { name: string; hex: string }[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  count: number;
  iconName: string;
  image: string;
  gradient: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  productName: string;
  verified: boolean;
}
