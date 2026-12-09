import React, { useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ClipboardList,
  Copy,
  Download,
  Eye,
  EyeOff,
  Flame,
  LayoutGrid,
  LayoutList,
  LayoutTemplate,
  List,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Star,
  Tags,
  Trash2,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import {
  Category,
  HomeLayoutStyle,
  HomeSectionId,
  MenuItem,
  OrderStatus,
  Promo,
} from '../types';
import { DishImage } from './DishImage';

interface AdminViewProps {
  onBackToUser: () => void;
}

type AdminTab = 'layouts' | 'products' | 'categories' | 'promos' | 'orders' | 'settings';

const LAYOUT_STYLES: {
  id: HomeLayoutStyle;
  name: string;
  description: string;
  badge: string;
}[] = [
  {
    id: 'showcase',
    name: 'Classic Showcase',
    description: 'Horizontal featured carousel, promo banner & popular list',
    badge: 'Default',
  },
  {
    id: 'grid',
    name: 'Grid Catalog',
    description: 'Multi-column product cards ideal for visual menus & stores',
    badge: 'Visual',
  },
  {
    id: 'list',
    name: 'Editorial List',
    description: 'Detailed wide rows highlighting descriptions, calories & prices',
    badge: 'Detailed',
  },
  {
    id: 'compact',
    name: 'Compact Menu',
    description: 'Dense quick-scan rows great for large catalogs & fast ordering',
    badge: 'Compact',
  },
];

const SECTION_LABELS: Record<HomeSectionId, { title: string; subtitle: string }> = {
  categories: {
    title: 'Category Tabs',
    subtitle: 'Full-text horizontal category tabs at the top of Home',
  },
  featured: {
    title: 'Main Menu / Featured Section',
    subtitle: 'Renders using the selected Home Layout Style above',
  },
  promo: {
    title: 'Special For You (Promos)',
    subtitle: 'Discount & highlighted offer cards',
  },
  popular: {
    title: 'Popular Now',
    subtitle: 'Top popular dishes with "See all" link',
  },
};

const ARTWORK_PRESETS = [
  { label: 'Auto (by name)', value: '' },
  { label: 'Curry Bowl', value: '/assets/ph_bowl_curry.svg' },
  { label: 'Chicken Bowl', value: '/assets/ph_bowl_chicken.svg' },
  { label: 'Pepperoni Pizza', value: '/assets/ph_pizza_pepperoni.svg' },
  { label: 'Fruit Pizza', value: '/assets/ph_pizza_fruit.svg' },
  { label: 'Garden Salad', value: '/assets/ph_salad_veg.svg' },
  { label: 'Tomato Salad', value: '/assets/ph_salad_tomato.svg' },
];

const ALL_SECTIONS: HomeSectionId[] = ['categories', 'featured', 'promo', 'popular'];

const ORDER_STATUS_STYLE: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  new: { label: 'New', color: '#2E6B4E', bg: '#EBF5F0' },
  confirmed: { label: 'Confirmed', color: '#1D4ED8', bg: '#EFF6FF' },
  preparing: { label: 'Preparing', color: '#C2410C', bg: '#FFF7ED' },
  ready: { label: 'Ready', color: '#15803D', bg: '#F0FDF4' },
  served: { label: 'Served', color: '#4B5563', bg: '#F3F4F6' },
  cancelled: { label: 'Cancelled', color: '#B91C1C', bg: '#FEF2F2' },
};

export const AdminView: React.FC<AdminViewProps> = ({ onBackToUser }) => {
  const {
    config,
    categories,
    items,
    promos,
    orders,
    formatMoney,
    showToast,
    updateConfig,
    upsertItem,
    deleteItem,
    upsertCategory,
    deleteCategory,
    upsertPromo,
    deletePromo,
    updateOrderStatus,
    resetDemoData,
  } = useMenuly();

  const [activeTab, setActiveTab] = useState<AdminTab>('layouts');
  const [qrOpen, setQrOpen] = useState(false);
  const [qrTable, setQrTable] = useState<string>('all');
  const qrContainerRef = useRef<HTMLDivElement | null>(null);

  // Products state
  const [itemSearch, setItemSearch] = useState('');
  const [itemCatFilter, setItemCatFilter] = useState('');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);

  // Categories state
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [isNewCat, setIsNewCat] = useState(false);

  // Promos state
  const [editingPromo, setEditingPromo] = useState<Promo | null>(null);
  const [isNewPromo, setIsNewPromo] = useState(false);

  // Orders filter
  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'completed'>('all');

  const activeOrderCount = orders.filter(
    (o) => o.status !== 'served' && o.status !== 'cancelled'
  ).length;

  const catMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const filteredItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (itemCatFilter && item.category !== itemCatFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.description} ${catMap.get(item.category)?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, itemSearch, itemCatFilter, catMap]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderFilter === 'active') return o.status !== 'served' && o.status !== 'cancelled';
      if (orderFilter === 'completed') return o.status === 'served' || o.status === 'cancelled';
      return true;
    });
  }, [orders, orderFilter]);

  const qrUrl = useMemo(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://menuless.app';
    return qrTable === 'all' ? base : `${base}/?table=${encodeURIComponent(qrTable)}`;
  }, [qrTable]);

  // Section order helpers
  const orderedSections = useMemo(() => {
    const active = config.homeLayout.filter((s) => ALL_SECTIONS.includes(s));
    const missing = ALL_SECTIONS.filter((s) => !active.includes(s));
    return [...active, ...missing];
  }, [config.homeLayout]);

  const toggleSectionVisibility = (sec: HomeSectionId) => {
    const visible = config.homeLayout.includes(sec);
    if (visible) {
      if (config.homeLayout.length <= 1) {
        showToast('At least one section must stay visible');
        return;
      }
      updateConfig({ homeLayout: config.homeLayout.filter((s) => s !== sec) });
    } else {
      const next = orderedSections.filter((s) => s === sec || config.homeLayout.includes(s));
      updateConfig({ homeLayout: next });
    }
  };

  const moveSection = (sec: HomeSectionId, dir: -1 | 1) => {
    const list = [...config.homeLayout];
    const idx = list.indexOf(sec);
    if (idx === -1) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= list.length) return;
    [list[idx], list[nextIdx]] = [list[nextIdx], list[idx]];
    updateConfig({ homeLayout: list });
  };

  const moveCategory = (cat: Category, dir: -1 | 1) => {
    const idx = categories.findIndex((c) => c.id === cat.id);
    const nextIdx = idx + dir;
    if (idx < 0 || nextIdx < 0 || nextIdx >= categories.length) return;
    const other = categories[nextIdx];
    upsertCategory({ ...cat, order: other.order });
    upsertCategory({ ...other, order: cat.order });
  };

  const openNewItemModal = () => {
    setIsNewItem(true);
    setEditingItem({
      id: `item_${Date.now()}`,
      name: '',
      description: '',
      price: 5.0,
      oldPrice: undefined,
      category: categories[0]?.id || 'burgers',
      calories: 400,
      rating: 4.8,
      prepTime: 10,
      order: items.length + 1,
      available: true,
      popular: false,
      featured: true,
      image: '',
    });
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) {
      showToast('Please enter a product name');
      return;
    }
    upsertItem({
      ...editingItem,
      name: editingItem.name.trim(),
      description: editingItem.description.trim(),
      price: Math.max(0, Number(editingItem.price) || 0),
      oldPrice:
        editingItem.oldPrice && editingItem.oldPrice > 0
          ? Number(editingItem.oldPrice)
          : undefined,
    });
    showToast(isNewItem ? 'Item added to menu' : 'Item updated');
    setEditingItem(null);
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingItem) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingItem({ ...editingItem, image: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat || !editingCat.name.trim()) {
      showToast('Please enter a category name');
      return;
    }
    const cleanId = isNewCat
      ? editingCat.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `cat_${Date.now()}`
      : editingCat.id;
    upsertCategory({
      ...editingCat,
      id: cleanId,
      name: editingCat.name.trim(),
      emoji: editingCat.emoji.trim() || '🍽️',
    });
    showToast(isNewCat ? 'Category added' : 'Category updated');
    setEditingCat(null);
  };

  const handleSavePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPromo || !editingPromo.title.trim()) {
      showToast('Please enter a promo title');
      return;
    }
    upsertPromo({
      ...editingPromo,
      title: editingPromo.title.trim(),
      badge: editingPromo.badge.trim(),
      sub: editingPromo.sub?.trim() || '',
    });
    showToast(isNewPromo ? 'Promo created' : 'Promo updated');
    setEditingPromo(null);
  };

  const handleDownloadQr = () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `menuless-qr-${qrTable}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('QR code downloaded');
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'layouts', label: 'Layouts', icon: <LayoutTemplate size={16} /> },
    { id: 'products', label: 'Products & Food', icon: <UtensilsCrossed size={16} />, badge: items.length },
    { id: 'categories', label: 'Categories', icon: <Tags size={16} />, badge: categories.length },
    { id: 'promos', label: 'Promos', icon: <Sparkles size={16} />, badge: promos.length },
    { id: 'orders', label: 'Orders', icon: <ClipboardList size={16} />, badge: activeOrderCount || undefined },
    { id: 'settings', label: 'Store Settings', icon: <Settings size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-20">
      {/* Top Admin Header */}
      <header className="bg-white border-b border-[#ECECEC] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/menuless.png"
              alt="Menuless Admin"
              className="w-10 h-10 rounded-xl object-cover border border-[#ECECEC]"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[18px] font-bold text-[#1B1B1B] leading-tight">
                  Menuless Admin
                </h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    config.orderingOpen
                      ? 'bg-[#EBF5F0] text-[#2E6B4E]'
                      : 'bg-[#FEF2F2] text-[#B91C1C]'
                  }`}
                >
                  {config.orderingOpen ? 'Open' : 'Closed'}
                </span>
              </div>
              <p className="text-[12px] text-[#8E8E93]">
                {config.restaurantName} · Controls live customer menu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="h-10 px-4 rounded-full bg-[#C1163D] hover:bg-[#A61134] text-white text-[13px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <QrCode size={16} />
              <span>Generate QR Code</span>
            </button>
            <button
              type="button"
              onClick={onBackToUser}
              className="h-10 px-4 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[13px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Eye size={16} />
              <span>View User Menu</span>
            </button>
          </div>
        </div>

        {/* Admin Home TabLayout (scrollable on mobile, crisp on desktop) */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1 sm:gap-2 min-w-max">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-3 flex items-center gap-2 text-[14px] whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#2E6B4E] text-[#2E6B4E] font-bold'
                      : 'border-transparent text-[#6E6E73] font-medium hover:text-[#1B1B1B]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                        active ? 'bg-[#2E6B4E] text-white' : 'bg-[#EFEFEF] text-[#1B1B1B]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* TAB 1: LAYOUTS */}
        {activeTab === 'layouts' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-[#EAEAEA] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[19px] font-bold text-[#1B1B1B]">
                    User Home Screen Layout Style
                  </h2>
                  <p className="text-[13px] text-[#8E8E93] mt-0.5">
                    Choose how food &amp; products appear on the customer Home screen across all devices.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onBackToUser}
                  className="px-4 py-2 rounded-full bg-[#EBF5F0] text-[#2E6B4E] text-[13px] font-bold hover:bg-[#DCEEE5] cursor-pointer"
                >
                  Preview live layout
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {LAYOUT_STYLES.map((layout) => {
                  const selected = (config.homeLayoutStyle || 'showcase') === layout.id;
                  return (
                    <button
                      key={layout.id}
                      type="button"
                      onClick={() => {
                        updateConfig({ homeLayoutStyle: layout.id });
                        showToast(`User menu layout set to ${layout.name}`);
                      }}
                      className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer flex flex-col ${
                        selected
                          ? 'border-[#2E6B4E] bg-[#F4FAF7] shadow-sm'
                          : 'border-[#ECECEC] bg-white hover:border-[#CFCFCF]'
                      }`}
                    >
                      {/* Mini Visual Wireframe */}
                      <div className="h-24 rounded-xl bg-white border border-[#EAEAEA] p-2.5 flex flex-col justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-6 rounded-full bg-[#2E6B4E]" />
                          <span className="h-1.5 w-8 rounded-full bg-[#E5E5E5]" />
                          <span className="h-1.5 w-7 rounded-full bg-[#E5E5E5]" />
                        </div>

                        {layout.id === 'showcase' && (
                          <div className="flex gap-2">
                            <div className="flex-1 h-12 rounded-lg bg-[#FFF1D2] border border-[#F3DFB8]" />
                            <div className="flex-1 h-12 rounded-lg bg-[#F5F5F5] border border-[#EAEAEA]" />
                            <div className="w-6 h-12 rounded-lg bg-[#F5F5F5] border border-[#EAEAEA]" />
                          </div>
                        )}
                        {layout.id === 'grid' && (
                          <div className="grid grid-cols-3 gap-1.5">
                            <div className="h-12 rounded-lg bg-[#EBF5F0] border border-[#CFE5D9]" />
                            <div className="h-12 rounded-lg bg-[#F5F5F5] border border-[#EAEAEA]" />
                            <div className="h-12 rounded-lg bg-[#F5F5F5] border border-[#EAEAEA]" />
                          </div>
                        )}
                        {layout.id === 'list' && (
                          <div className="space-y-1.5">
                            <div className="h-5 rounded-md bg-[#F5F5F5] border border-[#EAEAEA]" />
                            <div className="h-5 rounded-md bg-[#EBF5F0] border border-[#CFE5D9]" />
                          </div>
                        )}
                        {layout.id === 'compact' && (
                          <div className="grid grid-cols-2 gap-1.5">
                            <div className="h-5 rounded bg-[#EBF5F0]" />
                            <div className="h-5 rounded bg-[#F5F5F5]" />
                            <div className="h-5 rounded bg-[#F5F5F5]" />
                            <div className="h-5 rounded bg-[#F5F5F5]" />
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-[15px] font-bold text-[#1B1B1B]">
                          {layout.name}
                        </span>
                        {selected ? (
                          <span className="w-6 h-6 rounded-full bg-[#2E6B4E] text-white flex items-center justify-center shrink-0">
                            <Check size={14} />
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-[#8E8E93] bg-[#F5F5F5] px-2 py-0.5 rounded-full">
                            {layout.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[12px] text-[#707075] leading-snug">
                        {layout.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section Order & Secondary View Styles */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl border border-[#EAEAEA] p-5 sm:p-6">
                <h3 className="text-[17px] font-bold text-[#1B1B1B]">
                  Home Screen Section Order &amp; Visibility
                </h3>
                <p className="text-[13px] text-[#8E8E93] mt-0.5">
                  Control which sections appear on the user Home screen and in what order.
                </p>

                <div className="mt-4 space-y-2.5">
                  {orderedSections.map((sec) => {
                    const visible = config.homeLayout.includes(sec);
                    const visIndex = config.homeLayout.indexOf(sec);
                    const info = SECTION_LABELS[sec];
                    return (
                      <div
                        key={sec}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                          visible
                            ? 'bg-[#FAFAFA] border-[#E6E6E6]'
                            : 'bg-[#F8F8F8] border-[#F0F0F0] opacity-60'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-[14px] font-bold text-[#1B1B1B]">{info.title}</p>
                          <p className="text-[12px] text-[#8E8E93] truncate">{info.subtitle}</p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {visible && (
                            <>
                              <button
                                type="button"
                                aria-label={`Move ${info.title} up`}
                                disabled={visIndex <= 0}
                                onClick={() => moveSection(sec, -1)}
                                className="w-8 h-8 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center disabled:opacity-35 hover:bg-[#F0F0F0] cursor-pointer"
                              >
                                <ArrowUp size={14} />
                              </button>
                              <button
                                type="button"
                                aria-label={`Move ${info.title} down`}
                                disabled={visIndex >= config.homeLayout.length - 1}
                                onClick={() => moveSection(sec, 1)}
                                className="w-8 h-8 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center disabled:opacity-35 hover:bg-[#F0F0F0] cursor-pointer"
                              >
                                <ArrowDown size={14} />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleSectionVisibility(sec)}
                            className={`px-3 h-8 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                              visible
                                ? 'bg-[#2E6B4E] text-white'
                                : 'bg-white border border-[#D5D9DC] text-[#1B1B1B]'
                            }`}
                          >
                            {visible ? <Eye size={13} /> : <EyeOff size={13} />}
                            <span>{visible ? 'Shown' : 'Hidden'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-[#EAEAEA] p-5 sm:p-6 space-y-5">
                <div>
                  <h3 className="text-[17px] font-bold text-[#1B1B1B]">
                    Browse, Popular &amp; Artwork Styles
                  </h3>
                  <p className="text-[13px] text-[#8E8E93] mt-0.5">
                    Fine-tune how product cards render across secondary pages.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#ECECEC]">
                    <div>
                      <p className="text-[14px] font-bold text-[#1B1B1B]">Explore All Style</p>
                      <p className="text-[12px] text-[#8E8E93]">Card format on Explore &amp; Search</p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-white p-1 rounded-full border border-[#E6E6E6]">
                      <button
                        type="button"
                        onClick={() => updateConfig({ exploreStyle: 'grid' })}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer ${
                          config.exploreStyle === 'grid'
                            ? 'bg-[#2E6B4E] text-white'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        <LayoutGrid size={13} />
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateConfig({ exploreStyle: 'list' })}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer ${
                          config.exploreStyle === 'list'
                            ? 'bg-[#2E6B4E] text-white'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        <LayoutList size={13} />
                        <span>List</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#ECECEC]">
                    <div>
                      <p className="text-[14px] font-bold text-[#1B1B1B]">Popular Section Style</p>
                      <p className="text-[12px] text-[#8E8E93]">Card format on Home &amp; Popular page</p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-white p-1 rounded-full border border-[#E6E6E6]">
                      <button
                        type="button"
                        onClick={() => updateConfig({ popularStyle: 'grid' })}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer ${
                          config.popularStyle === 'grid'
                            ? 'bg-[#2E6B4E] text-white'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        <LayoutGrid size={13} />
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateConfig({ popularStyle: 'list' })}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer ${
                          config.popularStyle === 'list'
                            ? 'bg-[#2E6B4E] text-white'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        <List size={13} />
                        <span>List</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#ECECEC]">
                    <div>
                      <p className="text-[14px] font-bold text-[#1B1B1B]">Product Image Shape</p>
                      <p className="text-[12px] text-[#8E8E93]">Cutout illustration or circular photo crop</p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-white p-1 rounded-full border border-[#E6E6E6]">
                      <button
                        type="button"
                        onClick={() => updateConfig({ imageStyle: 'cutout' })}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          config.imageStyle === 'cutout'
                            ? 'bg-[#2E6B4E] text-white'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        Cutout
                      </button>
                      <button
                        type="button"
                        onClick={() => updateConfig({ imageStyle: 'round' })}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          config.imageStyle === 'round'
                            ? 'bg-[#2E6B4E] text-white'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        Round
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS & FOOD */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-[#EAEAEA] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <div className="flex-1 min-w-[200px] h-11 rounded-xl border border-[#D5D9DC] px-3 flex items-center gap-2 bg-white">
                  <Search size={16} className="text-[#9A9A9A]" />
                  <input
                    type="text"
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    placeholder="Search food or products..."
                    className="w-full text-[14px] outline-none bg-transparent"
                  />
                </div>
                <select
                  value={itemCatFilter}
                  onChange={(e) => setItemCatFilter(e.target.value)}
                  className="h-11 rounded-xl border border-[#D5D9DC] px-3 text-[13px] font-medium bg-white outline-none"
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={openNewItemModal}
                className="h-11 px-5 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[14px] font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Plus size={17} />
                <span>Add Product</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredItems.map((item) => {
                const cat = catMap.get(item.category);
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-[#EAEAEA] p-4 flex items-start gap-3.5"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-[#FAFAFA] border border-[#F0F0F0] flex items-center justify-center shrink-0">
                      <DishImage item={item} size={56} glow="none" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-bold text-[#1B1B1B] truncate">
                            {item.name}
                          </h3>
                          <p className="text-[12px] text-[#8E8E93]">
                            {cat ? `${cat.emoji} ${cat.name}` : item.category} ·{' '}
                            <span className="font-bold text-[#1B1B1B]">
                              {formatMoney(item.price)}
                            </span>
                            {item.oldPrice && item.oldPrice > item.price && (
                              <span className="ml-1.5 line-through text-[#9A9A9A]">
                                {formatMoney(item.oldPrice)}
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label={`Edit ${item.name}`}
                            onClick={() => {
                              setIsNewItem(false);
                              setEditingItem({ ...item });
                            }}
                            className="w-8 h-8 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] flex items-center justify-center text-[#1B1B1B] cursor-pointer"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${item.name}`}
                            onClick={() => {
                              deleteItem(item.id);
                              showToast(`Removed ${item.name}`);
                            }}
                            className="w-8 h-8 rounded-full bg-[#FFF5F5] hover:bg-[#FFE5E5] flex items-center justify-center text-[#E53935] cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {item.description && (
                        <p className="mt-1.5 text-[12px] text-[#707075] line-clamp-2">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            upsertItem({ ...item, available: !item.available })
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                            item.available
                              ? 'bg-[#EBF5F0] text-[#2E6B4E]'
                              : 'bg-[#FFE9E7] text-[#E53935]'
                          }`}
                        >
                          {item.available ? 'In stock' : 'Sold out'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            upsertItem({ ...item, featured: !item.featured })
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                            item.featured
                              ? 'bg-[#FFF7ED] text-[#C2410C]'
                              : 'bg-[#F5F5F5] text-[#8E8E93]'
                          }`}
                        >
                          <Star size={11} />
                          <span>Featured</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            upsertItem({ ...item, popular: !item.popular })
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                            item.popular
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'bg-[#F5F5F5] text-[#8E8E93]'
                          }`}
                        >
                          <Flame size={11} />
                          <span>Popular</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="bg-white rounded-3xl border border-[#EAEAEA] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[19px] font-bold text-[#1B1B1B]">Menu Categories</h2>
                <p className="text-[13px] text-[#8E8E93]">
                  Full category names are displayed in the User app tab bar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNewCat(true);
                  setEditingCat({
                    id: '',
                    name: '',
                    emoji: '🍽️',
                    order: categories.length + 1,
                  });
                }}
                className="h-10 px-4 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[13px] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={16} />
                <span>Add Category</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {categories.map((cat, idx) => {
                const count = items.filter((i) => i.category === cat.id).length;
                return (
                  <div
                    key={cat.id}
                    className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-white border border-[#ECECEC] flex items-center justify-center text-xl shrink-0">
                        {cat.emoji || '🍽️'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[15px] font-bold text-[#1B1B1B] truncate">{cat.name}</p>
                        <p className="text-[12px] text-[#8E8E93]">
                          {count} {count === 1 ? 'product' : 'products'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveCategory(cat, -1)}
                        className="w-7 h-7 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === categories.length - 1}
                        onClick={() => moveCategory(cat, 1)}
                        className="w-7 h-7 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewCat(false);
                          setEditingCat({ ...cat });
                        }}
                        className="w-7 h-7 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center cursor-pointer"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteCategory(cat.id);
                          showToast(`Deleted ${cat.name}`);
                        }}
                        className="w-7 h-7 rounded-full bg-[#FFF5F5] text-[#E53935] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: PROMOS */}
        {activeTab === 'promos' && (
          <div className="bg-white rounded-3xl border border-[#EAEAEA] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[19px] font-bold text-[#1B1B1B]">Special For You Promos</h2>
                <p className="text-[13px] text-[#8E8E93]">
                  Highlight discounted items or special store offers on the customer Home screen.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNewPromo(true);
                  setEditingPromo({
                    id: `promo_${Date.now()}`,
                    title: 'Today only',
                    badge: '20% OFF!',
                    sub: '',
                    itemId: items[0]?.id || '',
                    order: promos.length + 1,
                  });
                }}
                className="h-10 px-4 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[13px] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={16} />
                <span>Add Promo</span>
              </button>
            </div>

            {promos.length === 0 ? (
              <div className="mt-5 py-10 text-center rounded-2xl bg-[#FAFAFA] border border-[#F0F0F0]">
                <p className="text-sm text-[#8E8E93]">No active promos right now.</p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {promos.map((promo) => {
                  const linked = items.find((i) => i.id === promo.itemId);
                  return (
                    <div
                      key={promo.id}
                      className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[15px] font-bold text-[#1B1B1B]">
                            {promo.title}
                          </span>
                          {promo.badge && (
                            <span className="px-2 py-0.5 rounded-full bg-[#EBF5F0] text-[#2E6B4E] text-xs font-bold">
                              {promo.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[#8E8E93] mt-1 truncate">
                          {linked ? `Linked: ${linked.name} (${formatMoney(linked.price)})` : promo.sub || 'General promo banner'}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewPromo(false);
                            setEditingPromo({ ...promo });
                          }}
                          className="w-8 h-8 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center cursor-pointer"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deletePromo(promo.id);
                            showToast('Promo removed');
                          }}
                          className="w-8 h-8 rounded-full bg-[#FFF5F5] text-[#E53935] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-[#EAEAEA] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[19px] font-bold text-[#1B1B1B]">Incoming Orders</h2>
                <p className="text-[13px] text-[#8E8E93]">
                  Update status to notify customers in real time.
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-[#F6F6F6] p-1 rounded-full">
                {(['all', 'active', 'completed'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setOrderFilter(f)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer ${
                      orderFilter === f
                        ? 'bg-white text-[#1B1B1B] shadow-xs'
                        : 'text-[#6E6E73]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#EAEAEA] py-12 px-6 text-center">
                <ClipboardList size={34} className="mx-auto text-[#2E6B4E]" />
                <h3 className="mt-3 text-[17px] font-bold text-[#1B1B1B]">No orders yet</h3>
                <p className="mt-1 text-[13px] text-[#8E8E93]">
                  Orders placed from the User menu will appear here immediately.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredOrders.map((order) => {
                  const st = ORDER_STATUS_STYLE[order.status];
                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-3xl border border-[#EAEAEA] p-5 space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[17px] font-bold text-[#1B1B1B]">
                              #{order.code}
                            </span>
                            <span className="text-[12px] text-[#8E8E93]">
                              {new Date(order.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-[13px] text-[#6E6E73] mt-0.5">
                            {order.customer}
                            {order.phone ? ` · ${order.phone}` : ''}
                            {' · '}
                            {order.type === 'dine_in' && order.table
                              ? `Table ${order.table}`
                              : 'Takeaway'}
                          </p>
                        </div>

                        <span
                          className="px-3 py-1 rounded-full text-xs font-bold shrink-0"
                          style={{ backgroundColor: st.bg, color: st.color }}
                        >
                          {st.label}
                        </span>
                      </div>

                      {order.note && (
                        <div className="px-3 py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                          Note: {order.note}
                        </div>
                      )}

                      <div className="space-y-1.5 pt-2 border-t border-[#F2F2F2]">
                        {order.items.map((line) => (
                          <div key={line.id} className="flex justify-between text-[13px]">
                            <span className="font-medium text-[#1B1B1B]">
                              {line.qty}× {line.name}
                            </span>
                            <span className="font-bold text-[#1B1B1B]">
                              {formatMoney(line.total)}
                            </span>
                          </div>
                        ))}
                        <div className="pt-2 border-t border-[#F2F2F2] flex justify-between text-[14px] font-bold">
                          <span>Total ({order.payment.toUpperCase()})</span>
                          <span>{formatMoney(order.total)}</span>
                        </div>
                      </div>

                      <div className="pt-1 flex flex-wrap gap-1.5">
                        {(
                          [
                            ['confirmed', 'Confirm'],
                            ['preparing', 'Prepare'],
                            ['ready', 'Ready'],
                            ['served', 'Served'],
                            ['cancelled', 'Cancel'],
                          ] as [OrderStatus, string][]
                        ).map(([statusKey, label]) => (
                          <button
                            key={statusKey}
                            type="button"
                            disabled={order.status === statusKey}
                            onClick={() => updateOrderStatus(order.id, statusKey)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                              order.status === statusKey
                                ? 'bg-[#2E6B4E] text-white'
                                : statusKey === 'cancelled'
                                  ? 'bg-[#FFF5F5] text-[#E53935] hover:bg-[#FFE5E5]'
                                  : 'bg-[#F5F5F5] text-[#1B1B1B] hover:bg-[#EAEAEA]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: STORE SETTINGS */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-[#EAEAEA] p-5 sm:p-6 space-y-4">
              <h2 className="text-[18px] font-bold text-[#1B1B1B]">Store &amp; Brand Identity</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Restaurant / Store Name
                  </label>
                  <input
                    type="text"
                    value={config.restaurantName}
                    onChange={(e) => updateConfig({ restaurantName: e.target.value })}
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Greeting Text
                  </label>
                  <input
                    type="text"
                    value={config.greeting}
                    onChange={(e) => updateConfig({ greeting: e.target.value })}
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Main Headline
                  </label>
                  <input
                    type="text"
                    value={config.title}
                    onChange={(e) => updateConfig({ title: e.target.value })}
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={config.subtitle}
                    onChange={(e) => updateConfig({ subtitle: e.target.value })}
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Currency Symbol
                  </label>
                  <input
                    type="text"
                    value={config.currency}
                    onChange={(e) => updateConfig({ currency: e.target.value })}
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Avatar Emoji
                  </label>
                  <input
                    type="text"
                    value={config.avatar}
                    onChange={(e) => updateConfig({ avatar: e.target.value })}
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#EAEAEA] p-5 sm:p-6 space-y-4">
              <h2 className="text-[18px] font-bold text-[#1B1B1B]">Ordering &amp; Checkout Rules</h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Tables Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={config.tables}
                    onChange={(e) => updateConfig({ tables: Number(e.target.value) || 0 })}
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Service Fee (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step={0.5}
                    value={config.serviceFeePercent}
                    onChange={(e) =>
                      updateConfig({ serviceFeePercent: Number(e.target.value) || 0 })
                    }
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Min Order ({config.currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={config.minOrder}
                    onChange={(e) => updateConfig({ minOrder: Number(e.target.value) || 0 })}
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                {(
                  [
                    ['orderingOpen', 'Accepting Orders (Open / Closed)'],
                    ['dineIn', 'Allow Dine-in Orders'],
                    ['takeaway', 'Allow Takeaway Orders'],
                    ['requireTable', 'Require Table Number for Dine-in'],
                    ['requirePhone', 'Require Phone Number at Checkout'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => updateConfig({ [key]: !config[key] })}
                    className="w-full p-3 rounded-2xl bg-[#FAFAFA] border border-[#ECECEC] flex items-center justify-between cursor-pointer"
                  >
                    <span className="text-[14px] font-medium text-[#1B1B1B]">{label}</span>
                    <span
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                        config[key] ? 'bg-[#2E6B4E]' : 'bg-[#D5D9DC]'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                          config[key] ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                ))}
              </div>

              {!config.orderingOpen && (
                <div>
                  <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                    Closed Banner Message
                  </label>
                  <input
                    type="text"
                    value={config.closedMessage}
                    onChange={(e) => updateConfig({ closedMessage: e.target.value })}
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                  />
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="px-4 py-2.5 rounded-full bg-[#FFF5F5] hover:bg-[#FFE5E5] text-[#E53935] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw size={14} />
                  <span>Reset Menu to Demo Data</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* PRODUCT ADD / EDIT MODAL */}
      {editingItem && (
        <div
          onClick={() => setEditingItem(null)}
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleSaveItem}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[19px] font-bold text-[#1B1B1B]">
                {isNewItem ? 'Add Food / Product' : 'Edit Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="w-8 h-8 rounded-full bg-[#F6F6F6] flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                  Product / Dish Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  placeholder="e.g. Jollof Rice & Grilled Chicken"
                  className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                  Price ({config.currency}) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={editingItem.price}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, price: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                  Old Price (optional discount)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={editingItem.oldPrice ?? ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      oldPrice: e.target.value ? parseFloat(e.target.value) : undefined,
                    })
                  }
                  placeholder="e.g. 12.50"
                  className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                  Category
                </label>
                <select
                  value={editingItem.category}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium bg-white outline-none focus:border-[#2E6B4E]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                  Prep Time (min)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editingItem.prepTime}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, prepTime: parseInt(e.target.value, 10) || 0 })
                  }
                  className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                  Calories (kcal)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editingItem.calories}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, calories: parseInt(e.target.value, 10) || 0 })
                  }
                  className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                  Rating (0 - 5)
                </label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  value={editingItem.rating}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, rating: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingItem.description}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, description: e.target.value })
                  }
                  placeholder="Ingredients, size, or product details..."
                  className="w-full rounded-xl border border-[#D5D9DC] p-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E] resize-none"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-[12px] font-medium text-[#8E8E93]">
                  Image (Preset, URL, or Upload)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={
                      ARTWORK_PRESETS.some((p) => p.value === editingItem.image)
                        ? editingItem.image
                        : 'custom'
                    }
                    onChange={(e) => {
                      if (e.target.value !== 'custom') {
                        setEditingItem({ ...editingItem, image: e.target.value });
                      }
                    }}
                    className="h-10 rounded-xl border border-[#D5D9DC] px-3 text-[13px] bg-white outline-none"
                  >
                    {ARTWORK_PRESETS.map((p) => (
                      <option key={p.label} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                    <option value="custom">Custom URL / Upload</option>
                  </select>

                  <label className="h-10 px-3 rounded-xl bg-[#F6F6F6] hover:bg-[#ECECEC] text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                    <Upload size={14} />
                    <span>Upload image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <input
                  type="text"
                  value={editingItem.image}
                  onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                  placeholder="Or paste image URL (leave blank for automatic food icon)"
                  className="w-full h-10 rounded-xl border border-[#D5D9DC] px-3 text-[13px] outline-none focus:border-[#2E6B4E]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {(
                [
                  ['available', 'Available'],
                  ['featured', 'Show in Featured'],
                  ['popular', 'Mark Popular'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    setEditingItem({ ...editingItem, [key]: !editingItem[key] })
                  }
                  className={`px-3.5 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                    editingItem[key]
                      ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white'
                      : 'bg-white border-[#D5D9DC] text-[#1B1B1B]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="pt-2 flex gap-2.5">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="flex-1 h-11 rounded-full bg-[#F6F6F6] text-[#1B1B1B] text-[14px] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-[2] h-11 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[14px] font-bold cursor-pointer"
              >
                {isNewItem ? 'Add Product' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CATEGORY ADD / EDIT MODAL */}
      {editingCat && (
        <div
          onClick={() => setEditingCat(null)}
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleSaveCategory}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#1B1B1B]">
                {isNewCat ? 'New Category' : 'Edit Category'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="w-8 h-8 rounded-full bg-[#F6F6F6] flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={editingCat.name}
                onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                placeholder="e.g. Seafood, Pastries, Electronics"
                className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                Emoji Icon
              </label>
              <input
                type="text"
                value={editingCat.emoji}
                onChange={(e) => setEditingCat({ ...editingCat, emoji: e.target.value })}
                placeholder="🍔"
                className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[14px] font-bold cursor-pointer"
            >
              {isNewCat ? 'Create Category' : 'Save Category'}
            </button>
          </form>
        </div>
      )}

      {/* PROMO ADD / EDIT MODAL */}
      {editingPromo && (
        <div
          onClick={() => setEditingPromo(null)}
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleSavePromo}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#1B1B1B]">
                {isNewPromo ? 'New Promo' : 'Edit Promo'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingPromo(null)}
                className="w-8 h-8 rounded-full bg-[#F6F6F6] flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                Promo Title *
              </label>
              <input
                type="text"
                required
                value={editingPromo.title}
                onChange={(e) => setEditingPromo({ ...editingPromo, title: e.target.value })}
                placeholder="e.g. Only today"
                className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                Highlight Badge
              </label>
              <input
                type="text"
                value={editingPromo.badge}
                onChange={(e) => setEditingPromo({ ...editingPromo, badge: e.target.value })}
                placeholder="e.g. 25% OFF!"
                className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                Linked Product / Dish
              </label>
              <select
                value={editingPromo.itemId}
                onChange={(e) => setEditingPromo({ ...editingPromo, itemId: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium bg-white outline-none focus:border-[#2E6B4E]"
              >
                <option value="">None (custom message)</option>
                {items.map((it) => (
                  <option key={it.id} value={it.id}>
                    {it.name} ({formatMoney(it.price)})
                  </option>
                ))}
              </select>
            </div>

            {!editingPromo.itemId && (
              <div>
                <label className="block text-[12px] font-medium text-[#8E8E93] mb-1">
                  Subtitle / Message
                </label>
                <input
                  type="text"
                  value={editingPromo.sub || ''}
                  onChange={(e) => setEditingPromo({ ...editingPromo, sub: e.target.value })}
                  placeholder="Describe the offer..."
                  className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium outline-none focus:border-[#2E6B4E]"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[14px] font-bold cursor-pointer"
            >
              {isNewPromo ? 'Create Promo' : 'Save Promo'}
            </button>
          </form>
        </div>
      )}

      {/* GENERATE QR CODE SHEET (Ported from Menuless_admin bt_sheet_qr_bottomdialog_fragment) */}
      {qrOpen && (
        <div
          onClick={() => setQrOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[19px] font-bold text-[#1B1B1B]">Menu QR Code</h3>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F6F6F6] flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Table Selector */}
            <div className="mb-4">
              <label className="block text-[12px] font-medium text-[#8E8E93] mb-1.5">
                Target Table / Link
              </label>
              <select
                value={qrTable}
                onChange={(e) => setQrTable(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#D5D9DC] px-3 text-[13px] font-medium bg-white outline-none"
              >
                <option value="all">General Digital Menu (No table pre-selected)</option>
                {Array.from({ length: Math.max(1, config.tables) }, (_, idx) => (
                  <option key={idx + 1} value={String(idx + 1)}>
                    Table {idx + 1}
                  </option>
                ))}
              </select>
            </div>

            {/* Crimson Branded QR Card */}
            <div className="rounded-[24px] bg-[#C1163D] p-6 text-center text-white shadow-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <img
                  src="/assets/ic_cutlery_trio.svg"
                  alt=""
                  className="w-7 h-7 brightness-0 invert"
                />
                <span className="text-sm font-bold tracking-wide uppercase opacity-90">
                  {config.restaurantName}
                </span>
              </div>
              <h4 className="text-[22px] font-bold leading-snug">
                Scan Me To
                <br />
                View Our Menu
              </h4>
              {qrTable !== 'all' && (
                <span className="mt-2 inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                  Table {qrTable}
                </span>
              )}

              <div
                ref={qrContainerRef}
                className="mt-5 bg-white rounded-2xl p-5 inline-flex items-center justify-center relative shadow-inner"
              >
                <QRCodeSVG
                  value={qrUrl}
                  size={180}
                  bgColor="#FFFFFF"
                  fgColor="#1B1B1B"
                  level="M"
                />
              </div>
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(qrUrl);
                  showToast('Menu URL copied');
                }}
                className="flex-1 h-11 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] text-[#1B1B1B] text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy size={15} />
                <span>Copy link</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadQr}
                className="flex-1 h-11 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download size={15} />
                <span>Download QR</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
