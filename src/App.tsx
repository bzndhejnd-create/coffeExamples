import { useEffect, useState } from 'react';
import { CartProvider } from './context/CartContext';
import { OrderProvider } from './context/OrderContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { PromoBanner } from './components/PromoBanner';
import { MenuSection } from './components/MenuSection';
import { AboutSection } from './components/AboutSection';
import { ContactsSection } from './components/ContactsSection';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ActiveOrderWidget } from './components/ActiveOrderWidget';
import { BaristaDashboard } from './components/BaristaDashboard';
import { MenuCategory } from './types/menu';

const detectIsBaristaRoute = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.startsWith('/barista') ||
    window.location.hash === '#barista'
  );
};

export function App() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'Все'>('Все');
  const [isBaristaView, setIsBaristaView] = useState<boolean>(detectIsBaristaRoute);

  useEffect(() => {
    const syncRoute = () => setIsBaristaView(detectIsBaristaRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const openBaristaView = () => {
    window.history.pushState({}, '', '/barista');
    setIsBaristaView(true);
    window.scrollTo({ top: 0 });
  };

  const openStorefrontView = () => {
    window.history.pushState({}, '', '/');
    setIsBaristaView(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <OrderProvider>
      <CartProvider>
        {isBaristaView ? (
          <BaristaDashboard onBackToStorefront={openStorefrontView} />
        ) : (
          <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#111817]">
            <Navbar onOpenBarista={openBaristaView} />
            <main className="flex-1">
              <Hero />
              <PromoBanner onSelectDesserts={() => setActiveCategory('Десерты')} />
              <MenuSection
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory}
              />
              <AboutSection />
              <ContactsSection />
            </main>
            <Footer onOpenBarista={openBaristaView} />
            <CartDrawer />
            <ActiveOrderWidget />
          </div>
        )}
      </CartProvider>
    </OrderProvider>
  );
}

export default App;
