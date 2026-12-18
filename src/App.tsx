import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { CartDrawer } from './components/cart/CartDrawer';
import { FloatingWhatsAppAndEffects } from './components/layout/FloatingWhatsApp';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { SpotTickerBar } from './components/layout/SpotTickerBar';
import { StoreProvider } from './context/StoreContext';
import { useStore } from './context/storeContextDef';
import { HomePage } from './pages/HomePage';
import { ProductPage } from './pages/ProductPage';
import { formatUsd } from './utils/pricing';

const StorefrontShell: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { cartCount, cartSubtotal, setIsCartOpen } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const urlCategory = new URLSearchParams(location.search).get('category');
  const activeCategory = selectedCategory ?? urlCategory ?? 'all';

  // Scroll to featured bullion when arriving with ?category=...
  useEffect(() => {
    if (urlCategory) {
      window.setTimeout(() => {
        document
          .getElementById('featured-bullion')
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  }, [urlCategory]);

  const handleSelectCategory = (slug: string) => {
    setSelectedCategory(slug);
    const el = document.getElementById('featured-bullion');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenSearch = () => {
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        const el = document.getElementById('bullion-search-input');
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus();
      }, 200);
      return;
    }
    const el = document.getElementById('bullion-search-input');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => el.focus(), 350);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-bright-silver">
      <SpotTickerBar />
      <Navbar
        onSelectCategory={handleSelectCategory}
        onOpenSearch={handleOpenSearch}
      />

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                activeCategory={activeCategory}
                onSelectCategory={setSelectedCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            }
          />
          <Route path="/product/:slug" element={<ProductPage />} />
        </Routes>
      </main>

      <Footer />
      <CartDrawer />
      <FloatingWhatsAppAndEffects />

      {/* Mobile Sticky Cart CTA (PRD Section 7.2) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-obsidian/95 px-4 py-2.5 backdrop-blur-xl sm:hidden">
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="flex w-full items-center justify-between rounded-full silver-gradient-bg px-4 py-2.5 text-xs font-bold text-obsidian"
        >
          <span className="inline-flex items-center gap-2">
            <ShoppingBag className="size-4" />
            View Vault Cart ({cartCount})
          </span>
          <span className="font-mono">{formatUsd(cartSubtotal)}</span>
        </button>
      </div>
    </div>
  );
};

export const App = () => {
  return (
    <BrowserRouter>
      <StoreProvider>
        <StorefrontShell />
      </StoreProvider>
    </BrowserRouter>
  );
};

export default App;
