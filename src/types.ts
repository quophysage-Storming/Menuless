export type HomeSectionId = 'categories' | 'featured' | 'promo' | 'popular';
export type HomeLayoutStyle = 'showcase' | 'grid' | 'list' | 'compact';

export interface RestaurantConfig {
  restaurantName: string;
  greeting: string;
  title: string;
  subtitle: string;
  avatar: string;
  currency: string;
  serviceFeePercent: number;
  minOrder: number;
  orderingOpen: boolean;
  closedMessage: string;
  dineIn: boolean;
  takeaway: boolean;
  requireTable: boolean;
  requirePhone: boolean;
  tables: number;
  homeLayoutStyle: HomeLayoutStyle;
  homeLayout: HomeSectionId[];
  exploreStyle: 'grid' | 'list';
  popularStyle: 'grid' | 'list';
  imageStyle: 'cutout' | 'round';
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  image?: string;
  order: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  category: string;
  calories: number;
  rating: number;
  prepTime: number;
  order: number;
  available: boolean;
  popular: boolean;
  featured: boolean;
  image: string;
}

export interface Promo {
  id: string;
  title: string;
  sub?: string;
  badge: string;
  itemId: string;
  image?: string;
  order: number;
}

export interface CartLine {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  qty: number;
}

export type OrderType = 'dine_in' | 'takeaway';
export type PaymentMethod = 'cash' | 'momo';
export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'cancelled';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  total: number;
}

export interface Order {
  id: string;
  code: string;
  status: OrderStatus;
  createdAt: number;
  type: OrderType;
  table?: string;
  customer: string;
  phone: string;
  note: string;
  payment: PaymentMethod;
  currency: string;
  items: OrderItem[];
  itemCount: number;
  subtotal: number;
  serviceFee: number;
  total: number;
}

export interface CustomerPrefs {
  name: string;
  lastTable: string;
  lastPhone: string;
  lastType: OrderType;
  lastPay: PaymentMethod;
}

export type SortOption = 0 | 1 | 2 | 3 | 4;
// 0: Recommended, 1: Price low-high, 2: Price high-low, 3: Top rated, 4: Name A-Z
