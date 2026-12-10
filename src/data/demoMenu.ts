import { Category, MenuItem, Promo, RestaurantConfig } from '../types';
import smashBurgerImg from '../assets/images/dish_smash_burger_1796941523214.jpg';
import artisanPizzaImg from '../assets/images/dish_artisan_pizza_1796941523456.jpg';
import teriyakiBowlImg from '../assets/images/dish_teriyaki_bowl_1796941523228.jpg';
import freshSaladImg from '../assets/images/dish_fresh_salad_1796941523819.jpg';
import dessertCakeImg from '../assets/images/dish_dessert_cake_1796941523880.jpg';
import freshDrinkImg from '../assets/images/dish_fresh_drink_1796941524488.jpg';

export const DEMO_CONFIG: RestaurantConfig = {
  restaurantName: 'Menuly Kitchen',
  greeting: 'Hi, Dear!',
  title: 'Find your best food',
  subtitle: 'Order & Eat. 😎',
  avatar: '🧔',
  currency: 'GH₵',
  serviceFeePercent: 0,
  minOrder: 0,
  orderingOpen: true,
  closedMessage: 'We are closed right now. Come back soon!',
  dineIn: true,
  takeaway: true,
  requireTable: true,
  requirePhone: true,
  tables: 20,
  homeLayoutStyle: 'showcase',
  homeLayout: ['categories', 'featured', 'promo', 'popular'],
  exploreStyle: 'grid',
  popularStyle: 'list',
  imageStyle: 'cutout',
};

export const DEMO_CATEGORIES: Category[] = [
  { id: 'burgers', name: 'Burgers', emoji: '🍔', order: 1 },
  { id: 'pizza', name: 'Pizza', emoji: '🍕', order: 2 },
  { id: 'bowls', name: 'Bowls', emoji: '🍜', order: 3 },
  { id: 'salads', name: 'Salads', emoji: '🥗', order: 4 },
  { id: 'desserts', name: 'Desserts', emoji: '🍰', order: 5 },
  { id: 'drinks', name: 'Drinks', emoji: '🥤', order: 6 },
];

export const DEMO_ITEMS: MenuItem[] = [
  {
    id: 'classic-smash',
    name: 'Classic Smash Burger',
    description:
      'Double smashed beef patty, melted cheddar, pickles and our house sauce on a toasted brioche bun.',
    price: 9.5,
    category: 'burgers',
    calories: 640,
    rating: 4.8,
    prepTime: 12,
    order: 1,
    available: true,
    popular: true,
    featured: true,
    image: '',
  },
  {
    id: 'crispy-chicken',
    name: 'Crispy Chicken Burger',
    description: 'Buttermilk fried chicken, crunchy slaw and spicy mayo.',
    price: 8.75,
    category: 'burgers',
    calories: 590,
    rating: 4.6,
    prepTime: 12,
    order: 2,
    available: true,
    popular: true,
    featured: false,
    image: '',
  },
  {
    id: 'smoky-bbq',
    name: 'Smoky BBQ Burger',
    description: 'Beef patty, crispy onions, bacon and smoky BBQ glaze.',
    price: 10.25,
    category: 'burgers',
    calories: 720,
    rating: 4.5,
    prepTime: 14,
    order: 3,
    available: true,
    popular: false,
    featured: false,
    image: '',
  },
  {
    id: 'margherita',
    name: 'Margherita',
    description:
      'San Marzano tomato, fresh mozzarella and basil on a thin stone-baked base.',
    price: 8.5,
    category: 'pizza',
    calories: 520,
    rating: 4.7,
    prepTime: 15,
    order: 4,
    available: true,
    popular: true,
    featured: true,
    image: '',
  },
  {
    id: 'pepperoni',
    name: 'Pepperoni Feast',
    description: 'Double pepperoni, mozzarella and a drizzle of hot honey.',
    price: 11.0,
    oldPrice: 12.5,
    category: 'pizza',
    calories: 610,
    rating: 4.9,
    prepTime: 15,
    order: 5,
    available: true,
    popular: true,
    featured: true,
    image: '',
  },
  {
    id: 'frutti-pizza',
    name: 'Frutti Pizza',
    description: 'Hot fresh pizza with seasonal fruit and soft mozzarella.',
    price: 9.99,
    category: 'pizza',
    calories: 480,
    rating: 4.4,
    prepTime: 15,
    order: 6,
    available: true,
    popular: false,
    featured: false,
    image: '',
  },
  {
    id: 'teriyaki-bowl',
    name: 'Chicken Teriyaki Bowl',
    description:
      'Grilled chicken, sticky teriyaki, steamed rice, edamame and sesame.',
    price: 8.5,
    oldPrice: 10.5,
    category: 'bowls',
    calories: 560,
    rating: 4.8,
    prepTime: 10,
    order: 7,
    available: true,
    popular: true,
    featured: true,
    image: '',
  },
  {
    id: 'veggie-curry',
    name: 'Veggie Curry Bowl',
    description:
      'Chickpeas and sweet potato in a mild coconut curry with basmati rice.',
    price: 9.2,
    category: 'bowls',
    calories: 480,
    rating: 4.5,
    prepTime: 12,
    order: 8,
    available: true,
    popular: false,
    featured: true,
    image: '',
  },
  {
    id: 'pasta-bowl',
    name: 'Creamy Pasta Bowl',
    description: 'Penne in a parmesan cream sauce with roasted mushrooms.',
    price: 9.5,
    category: 'bowls',
    calories: 610,
    rating: 4.6,
    prepTime: 12,
    order: 9,
    available: true,
    popular: true,
    featured: false,
    image: '',
  },
  {
    id: 'garden-salad',
    name: 'Fresh Garden Salad',
    description: 'Crisp greens, cucumber, cherry tomatoes and lemon dressing.',
    price: 6.9,
    category: 'salads',
    calories: 180,
    rating: 4.3,
    prepTime: 6,
    order: 10,
    available: true,
    popular: false,
    featured: false,
    image: '',
  },
  {
    id: 'feta-salad',
    name: 'Tomato & Feta Salad',
    description: 'Heirloom tomatoes, feta, olives and oregano.',
    price: 7.4,
    category: 'salads',
    calories: 260,
    rating: 4.6,
    prepTime: 6,
    order: 11,
    available: true,
    popular: false,
    featured: false,
    image: '',
  },
  {
    id: 'lava-cake',
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with a molten centre and vanilla cream.',
    price: 5.5,
    category: 'desserts',
    calories: 430,
    rating: 4.9,
    prepTime: 8,
    order: 12,
    available: true,
    popular: true,
    featured: false,
    image: '',
  },
  {
    id: 'cheesecake',
    name: 'Strawberry Cheesecake',
    description: 'Creamy baked cheesecake with fresh strawberry compote.',
    price: 5.9,
    category: 'desserts',
    calories: 470,
    rating: 4.7,
    prepTime: 5,
    order: 13,
    available: true,
    popular: false,
    featured: false,
    image: '',
  },
  {
    id: 'orange-juice',
    name: 'Fresh Orange Juice',
    description: 'Squeezed to order. No added sugar.',
    price: 3.5,
    category: 'drinks',
    calories: 110,
    rating: 4.5,
    prepTime: 3,
    order: 14,
    available: true,
    popular: false,
    featured: false,
    image: '',
  },
  {
    id: 'iced-latte',
    name: 'Iced Latte',
    description: 'Double espresso over milk and ice.',
    price: 4.2,
    category: 'drinks',
    calories: 120,
    rating: 4.6,
    prepTime: 4,
    order: 15,
    available: true,
    popular: false,
    featured: false,
    image: '',
  },
  {
    id: 'lemonade',
    name: 'Sparkling Lemonade',
    description: 'Lemon, mint and sparkling water.',
    price: 3.2,
    category: 'drinks',
    calories: 90,
    rating: 4.2,
    prepTime: 3,
    order: 16,
    available: false,
    popular: false,
    featured: false,
    image: '',
  },
];

export const DEMO_PROMOS: Promo[] = [
  {
    id: 'today',
    title: 'Only today',
    badge: '25% OFF!',
    itemId: 'teriyaki-bowl',
    order: 1,
  },
];

export const FOOD_PHOTO_ASSETS = {
  burger: smashBurgerImg,
  pizza: artisanPizzaImg,
  bowl: teriyakiBowlImg,
  salad: freshSaladImg,
  dessert: dessertCakeImg,
  drink: freshDrinkImg,
} as const;

export function getDishPlaceholder(item: {
  id: string;
  name: string;
  category: string;
}): string {
  const cat = (item.category || '').toLowerCase();
  const k = `${item.name} ${item.category}`.toLowerCase();
  if (cat.includes('burger') || k.includes('burger')) return FOOD_PHOTO_ASSETS.burger;
  if (cat.includes('pizza') || k.includes('pizza')) return FOOD_PHOTO_ASSETS.pizza;
  if (cat.includes('salad') || k.includes('salad')) return FOOD_PHOTO_ASSETS.salad;
  if (
    cat.includes('dessert') ||
    k.includes('cake') ||
    k.includes('cheesecake') ||
    k.includes('sweet')
  ) {
    return FOOD_PHOTO_ASSETS.dessert;
  }
  if (
    cat.includes('drink') ||
    k.includes('juice') ||
    k.includes('latte') ||
    k.includes('lemonade') ||
    k.includes('coffee') ||
    k.includes('tea')
  ) {
    return FOOD_PHOTO_ASSETS.drink;
  }
  if (cat.includes('bowl') || k.includes('bowl') || k.includes('pasta') || k.includes('curry')) {
    return FOOD_PHOTO_ASSETS.bowl;
  }
  return FOOD_PHOTO_ASSETS.bowl;
}
