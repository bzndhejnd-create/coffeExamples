import { useState } from 'react';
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
import { MenuCategory } from './types/menu';

export function App() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'Все'>('Все');

  return (
    <OrderProvider>
      <CartProvider>
        <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#111817]">
          <Navbar />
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
          <Footer />
          <CartDrawer />
          <ActiveOrderWidget />
        </div>
      </CartProvider>
    </OrderProvider>
  );
}

export default App;
